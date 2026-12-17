const Destination = require('../models/Destination');

const hasValidGeminiKey = () => {
  const key = process.env.GEMINI_API_KEY;
  return Boolean(key && key.trim() && !key.includes('your_gemini_api_key'));
};

/**
 * Calls Google Gemini API with structured JSON prompt to generate a day-wise trip itinerary.
 * Falls back cleanly to a destination-aware smart itinerary engine when GEMINI_API_KEY is unset.
 */
async function generateTripItinerary({
  startingLocation,
  destination,
  travelDate,
  days = 4,
  travellers = 2,
  totalBudget = 2000,
  interestType = 'Culture & Sightseeing',
  travelType = 'family-friendly',
  specialConditions = [],
  routeInfo = null,
}) {
  const numDays = Math.max(1, Math.min(14, Number(days) || 4));
  const numTravellers = Math.max(1, Number(travellers) || 1);
  const budgetTotal = Math.max(100, Number(totalBudget) || 1500);

  if (hasValidGeminiKey()) {
    try {
      const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${process.env.GEMINI_API_KEY}`;

      const prompt = `You are TripNext AI, an expert travel planner.
Create a realistic, detailed ${numDays}-day travel itinerary from "${startingLocation}" to "${destination}" starting on ${travelDate} for ${numTravellers} traveller(s).
Total budget: $${budgetTotal} USD.
Primary interest: ${interestType}.
Travel style: ${travelType}.
Special conditions/accessibility needs: ${specialConditions.length ? specialConditions.join(', ') : 'None'}.
Estimated transit context: ${routeInfo ? `${routeInfo.distanceText}, ${routeInfo.estimatedTravelTime} via ${routeInfo.recommendedMode}` : 'Standard international/regional transit'}.

Return ONLY valid JSON matching this exact shape:
{
  "title": "Catchy trip title",
  "overview": "2-3 sentence trip summary tailored to the user's situation",
  "budgetBreakdown": {
    "transportation": number,
    "hotel": number,
    "food": number,
    "activity": number,
    "other": number
  },
  "dayWisePlan": [
    {
      "day": 1,
      "theme": "Day theme",
      "placesToVisit": ["Place A", "Place B"],
      "mealsSuggestion": "Breakfast / Lunch / Dinner recommendation",
      "schedule": [
        {
          "time": "09:00 AM",
          "activity": "Activity description",
          "place": "Specific landmark or neighborhood",
          "travelTime": "20 mins transit",
          "notes": "Helpful tip considering travelType & specialConditions",
          "estimatedCost": 45
        }
      ]
    }
  ]
}`;

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: 0.7,
          },
        }),
      });

      if (response.ok) {
        const result = await response.json();
        const rawText = result?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (rawText) {
          const parsed = JSON.parse(rawText);
          const breakdown = parsed.budgetBreakdown || computeBudgetBreakdown(budgetTotal);
          const estimatedTotalCost =
            (breakdown.transportation || 0) +
            (breakdown.hotel || 0) +
            (breakdown.food || 0) +
            (breakdown.activity || 0) +
            (breakdown.other || 0);

          return {
            aiSource: 'gemini-api',
            title: parsed.title || `${numDays}-Day ${destination} Smart Itinerary`,
            overview: parsed.overview,
            budgetBreakdown: breakdown,
            estimatedTotalCost,
            dayWisePlan: parsed.dayWisePlan || [],
          };
        }
      }
    } catch (err) {
      console.warn('[GeminiService] Falling back to built-in planner:', err.message);
    }
  }

  return buildStructuredFallbackItinerary({
    startingLocation,
    destination,
    travelDate,
    numDays,
    numTravellers,
    budgetTotal,
    interestType,
    travelType,
    specialConditions,
    routeInfo,
  });
}

function computeBudgetBreakdown(totalBudget) {
  const transportation = Math.round(totalBudget * 0.28);
  const hotel = Math.round(totalBudget * 0.34);
  const food = Math.round(totalBudget * 0.18);
  const activity = Math.round(totalBudget * 0.13);
  const other = Math.max(0, totalBudget - (transportation + hotel + food + activity));
  return { transportation, hotel, food, activity, other };
}

async function buildStructuredFallbackItinerary({
  startingLocation,
  destination,
  travelDate,
  numDays,
  numTravellers,
  budgetTotal,
  interestType,
  travelType,
  specialConditions,
  routeInfo,
}) {
  const matchedDest = await Destination.findOne({
    $or: [
      { name: { $regex: destination, $options: 'i' } },
      { country: { $regex: destination, $options: 'i' } },
    ],
  }).lean();

  const popularPlaces = matchedDest?.popularPlaces?.map((p) => p.name) || [
    `${destination} Historic Old Town`,
    `${destination} Central Cultural Museum`,
    `${destination} Scenic Waterfront Promenade`,
    `${destination} Botanical Gardens & Viewpoint`,
  ];

  const hiddenGems = matchedDest?.hiddenSpots?.map((h) => h.name) || [
    `${destination} Artisan Quarter`,
    `${destination} Sunset Panoramic Terrace`,
  ];

  const paceNote =
    travelType === 'senior-friendly' || specialConditions.includes('accessibility')
      ? 'Step-free route with frequent rest stops and private shuttle option.'
      : travelType === 'family-friendly'
        ? 'Kid-friendly pacing with shaded rest areas and flexible snack breaks.'
        : travelType === 'honeymoon'
          ? 'Curated romantic ambiance with sunset photo viewpoints.'
          : 'Optimized local transit routing to minimize wait times.';

  const breakdown = computeBudgetBreakdown(budgetTotal);
  const dailyActivityBudget = Math.max(25, Math.round(breakdown.activity / numDays));
  const dailyFoodBudget = Math.max(20, Math.round(breakdown.food / numDays));

  const dayThemes = [
    `Arrival from ${startingLocation} & Iconic Orientation`,
    `Deep Dive into ${interestType} & Landmarks`,
    `Hidden Gems, Local Flavors & Scenic Exploration`,
    `Leisurely Neighborhood Stroll & Cultural Showcase`,
    `Day Excursion & Memorable Farewell Evening`,
  ];

  const dayWisePlan = Array.from({ length: numDays }, (_, index) => {
    const dayNum = index + 1;
    const primaryPlace = popularPlaces[index % popularPlaces.length];
    const secondaryPlace = popularPlaces[(index + 1) % popularPlaces.length];
    const gemPlace = hiddenGems[index % hiddenGems.length];

    if (dayNum === 1) {
      return {
        day: 1,
        theme: dayThemes[0],
        placesToVisit: [primaryPlace, `${destination} Central District`],
        mealsSuggestion: `Welcome dinner featuring authentic ${matchedDest?.country || destination} cuisine (~$${Math.round(dailyFoodBudget * 0.6)}).`,
        schedule: [
          {
            time: '09:30 AM',
            activity: `Depart ${startingLocation} toward ${destination}`,
            place: `${startingLocation} Transit Hub`,
            travelTime: routeInfo?.estimatedTravelTime || '2h 45m transit',
            notes: `Check-in & luggage drop at your ${travelType} accommodation.`,
            estimatedCost: Math.round(breakdown.transportation * 0.5),
          },
          {
            time: '02:30 PM',
            activity: `Guided orientation walk around ${primaryPlace}`,
            place: primaryPlace,
            travelTime: '20 mins local transit',
            notes: paceNote,
            estimatedCost: Math.round(dailyActivityBudget * 0.5),
          },
          {
            time: '07:00 PM',
            activity: 'Welcome culinary evening & night stroll',
            place: `${destination} Old Quarter`,
            travelTime: '12 mins walk/taxi',
            notes: 'Reserve a table near your hotel for easy evening return.',
            estimatedCost: dailyFoodBudget,
          },
        ],
      };
    }

    if (dayNum === numDays) {
      return {
        day: dayNum,
        theme: 'Souvenir Stroll, Local Café & Return Journey',
        placesToVisit: [gemPlace, `${destination} Artisan Market`],
        mealsSuggestion: `Relaxed brunch at a local café near ${gemPlace}.`,
        schedule: [
          {
            time: '09:30 AM',
            activity: `Morning coffee & relaxed visit to ${gemPlace}`,
            place: gemPlace,
            travelTime: '15 mins local transit',
            notes: paceNote,
            estimatedCost: Math.round(dailyActivityBudget * 0.4),
          },
          {
            time: '12:30 PM',
            activity: 'Final souvenir shopping & farewell lunch',
            place: `${destination} Artisan Market`,
            travelTime: '10 mins walk',
            notes: 'Keep digital boarding passes & hotel checkout confirmation handy.',
            estimatedCost: dailyFoodBudget,
          },
          {
            time: '04:00 PM',
            activity: `Return journey to ${startingLocation}`,
            place: `${destination} Departure Terminal`,
            travelTime: routeInfo?.estimatedTravelTime || '2h 45m transit',
            notes: 'Buffer 90 minutes prior to departure.',
            estimatedCost: Math.round(breakdown.transportation * 0.5),
          },
        ],
      };
    }

    return {
      day: dayNum,
      theme: dayThemes[index % dayThemes.length],
      placesToVisit: [secondaryPlace, gemPlace],
      mealsSuggestion: `Local street-food tasting lunch & scenic dinner near ${secondaryPlace}.`,
      schedule: [
        {
          time: '09:00 AM',
          activity: `Explore ${secondaryPlace} (${interestType} focus)`,
          place: secondaryPlace,
          travelTime: '18 mins transit',
          notes: `Book early morning entry to beat peak crowds. ${paceNote}`,
          estimatedCost: Math.round(dailyActivityBudget * 0.6),
        },
        {
          time: '01:00 PM',
          activity: 'Midday regional dining & café recharge',
          place: `${destination} Culinary District`,
          travelTime: '10 mins walk',
          notes: 'Great spot for dietary-flexible local specialties.',
          estimatedCost: Math.round(dailyFoodBudget * 0.5),
        },
        {
          time: '03:30 PM',
          activity: `Discover hidden spot: ${gemPlace}`,
          place: gemPlace,
          travelTime: '22 mins scenic transit',
          notes: 'Less crowded afternoon window ideal for photos & relaxation.',
          estimatedCost: Math.round(dailyActivityBudget * 0.4),
        },
      ],
    };
  });

  const estimatedTotalCost =
    breakdown.transportation + breakdown.hotel + breakdown.food + breakdown.activity + breakdown.other;

  return {
    aiSource: 'gemini-smart-fallback',
    title: `${numDays}-Day ${travelType.replace('-', ' ').replace(/\b\w/g, (c) => c.toUpperCase())} ${destination} Escape`,
    overview: `Tailored for ${numTravellers} traveller(s) departing ${startingLocation} on ${travelDate}, blending ${interestType.toLowerCase()} highlights with hidden local gems within a $${budgetTotal.toLocaleString()} budget.${specialConditions.length ? ` Configured for: ${specialConditions.join(', ')}.` : ''}`,
    budgetBreakdown: breakdown,
    estimatedTotalCost,
    dayWisePlan,
  };
}

/**
 * Gemini AI Destination Suggestions based on user's budget tier, interests, and travel style.
 */
async function generateAiDestinationSuggestions({ budget = 1800, days = 5, interest = 'Beaches', travelType = 'family-friendly' }) {
  const dailyBudget = Math.round(Number(budget) / Math.max(1, Number(days)));
  const allDestinations = await Destination.find().lean();

  if (hasValidGeminiKey()) {
    try {
      const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${process.env.GEMINI_API_KEY}`;
      const prompt = `Suggest top 4 travel destinations for a ${days}-day ${travelType} trip with $${budget} total budget (~$${dailyBudget}/day) focusing on ${interest}.
Available catalog destinations: ${allDestinations.map((d) => `${d.name}, ${d.country} (${d.category}, ~$${d.averageDailyBudget}/day)`).join('; ')}.
Return ONLY valid JSON: { "reasoning": "short summary", "recommendations": [{ "name": "City", "country": "Country", "whyItFits": "1-2 sentences", "estimatedTripCost": number, "hiddenGemTip": "specific hidden spot" }] }`;

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: 'application/json', temperature: 0.6 },
        }),
      });
      if (res.ok) {
        const json = await res.json();
        const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) {
          const parsed = JSON.parse(text);
          return { source: 'gemini-api', ...parsed, catalogMatches: allDestinations };
        }
      }
    } catch (err) {
      console.warn('[GeminiService] Destination suggestion fallback:', err.message);
    }
  }

  const scored = allDestinations
    .map((dest) => {
      let score = 50;
      if (dest.category.toLowerCase() === interest.toLowerCase()) score += 25;
      if (dest.interests?.some((i) => i.toLowerCase().includes(interest.toLowerCase()))) score += 15;
      if (dest.travelTypes?.includes(travelType)) score += 15;
      if (dest.averageDailyBudget <= dailyBudget * 1.15) score += 20;
      else score -= 15;
      return { dest, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 4);

  return {
    source: 'gemini-smart-fallback',
    reasoning: `Matched ${scored.length} destinations optimized for $${budget} over ${days} days (~$${dailyBudget}/day) with ${interest} highlights and ${travelType} comfort.`,
    recommendations: scored.map(({ dest }) => ({
      destinationId: dest._id,
      name: dest.name,
      country: dest.country,
      category: dest.category,
      rating: dest.rating,
      imageUrl: dest.imageUrl,
      bestTimeToVisit: dest.bestTimeToVisit,
      weatherInfo: dest.weatherInfo,
      estimatedTripCost: dest.averageDailyBudget * Number(days),
      whyItFits: `${dest.summary} Best enjoyed during ${dest.bestTimeToVisit} with average daily spend ~$${dest.averageDailyBudget}.`,
      hiddenGemTip: dest.hiddenSpots?.[0]?.name
        ? `${dest.hiddenSpots[0].name} — ${dest.hiddenSpots[0].description}`
        : `Explore local neighborhood cafés beyond the central square.`,
    })),
  };
}

module.exports = { generateTripItinerary, generateAiDestinationSuggestions };
