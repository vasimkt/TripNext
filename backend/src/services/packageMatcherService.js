/**
 * Smart Situation-Based Package Matching Engine
 * Scores and ranks agency tour packages against the traveller's exact situation:
 * budget range, travel type (family-friendly, solo, senior-friendly, honeymoon, adventure),
 * group size, duration, starting location, interests, season/weather suitability, and accessibility needs.
 */
function scoreAndMatchPackages(packages, criteria = {}) {
  const {
    destination = '',
    category = '',
    budgetMax,
    budgetMin,
    travelType = '',
    durationDays,
    startingLocation = '',
    interests = [],
    season = '',
    month = '',
    travellers = 1,
    accessibilityNeeds = [],
  } = criteria;

  const normalizedInterests = Array.isArray(interests)
    ? interests.map((i) => i.toLowerCase())
    : String(interests || '')
        .split(',')
        .map((i) => i.trim().toLowerCase())
        .filter(Boolean);

  const normalizedAccessibility = Array.isArray(accessibilityNeeds)
    ? accessibilityNeeds.map((a) => a.toLowerCase())
    : String(accessibilityNeeds || '')
        .split(',')
        .map((a) => a.trim().toLowerCase())
        .filter(Boolean);

  const groupCount = Number(travellers) || 1;
  const maxBudgetNum = budgetMax ? Number(budgetMax) : null;
  const minBudgetNum = budgetMin ? Number(budgetMin) : null;
  const targetDays = durationDays ? Number(durationDays) : null;

  const scored = packages
    .filter((pkg) => {
      if (category && category !== 'All' && pkg.category.toLowerCase() !== category.toLowerCase()) {
        return false;
      }
      if (destination) {
        const q = destination.toLowerCase();
        const matchesPlace =
          pkg.destinationName.toLowerCase().includes(q) ||
          pkg.country.toLowerCase().includes(q) ||
          pkg.title.toLowerCase().includes(q);
        if (!matchesPlace) return false;
      }
      return true;
    })
    .map((pkg) => {
      let score = 45; // Baseline relevance
      const matchReasons = [];

      // 1. Budget match (up to +20)
      if (maxBudgetNum) {
        if (pkg.pricePerPerson <= maxBudgetNum && (!minBudgetNum || pkg.pricePerPerson >= minBudgetNum)) {
          score += 20;
          matchReasons.push(`Within your $${maxBudgetNum.toLocaleString()}/person budget`);
        } else if (pkg.pricePerPerson <= maxBudgetNum * 1.15) {
          score += 8;
          matchReasons.push('Close to your target budget');
        } else {
          score -= 15;
        }
      }

      // 2. Travel type / Situation match (up to +18)
      if (travelType) {
        const tt = travelType.toLowerCase();
        if (pkg.travelTypes?.some((t) => t.toLowerCase() === tt)) {
          score += 18;
          matchReasons.push(`Tailored for ${travelType.replace('-', ' ')} travellers`);
        } else {
          score -= 5;
        }
      }

      // 3. Group size suitability (up to +8)
      if (pkg.groupSize) {
        if (groupCount >= (pkg.groupSize.min || 1) && groupCount <= (pkg.groupSize.max || 20)) {
          score += 8;
          matchReasons.push(`Supports group of ${groupCount}`);
        } else {
          score -= 10;
        }
      }

      // 4. Duration fit (up to +10)
      if (targetDays) {
        const diff = Math.abs(pkg.durationDays - targetDays);
        if (diff === 0) {
          score += 10;
          matchReasons.push(`Exact ${targetDays}-day itinerary match`);
        } else if (diff <= 2) {
          score += 6;
          matchReasons.push(`Flexible ${pkg.durationDays}-day duration`);
        }
      }

      // 5. Starting location match (up to +7)
      if (startingLocation) {
        const sl = startingLocation.toLowerCase();
        if (
          pkg.startingLocations?.some((loc) => loc.toLowerCase() === 'anywhere' || loc.toLowerCase().includes(sl))
        ) {
          score += 7;
          matchReasons.push(`Departure supported from ${startingLocation}`);
        }
      }

      // 6. Interests overlap (up to +12)
      if (normalizedInterests.length > 0 && pkg.interests?.length) {
        const pkgInterests = pkg.interests.map((i) => i.toLowerCase());
        const overlap = normalizedInterests.filter((i) => pkgInterests.some((pi) => pi.includes(i)));
        if (overlap.length > 0) {
          score += Math.min(12, overlap.length * 6);
          matchReasons.push(`Matches interests: ${overlap.join(', ')}`);
        }
      }

      // 7. Season / Month suitability (up to +8)
      if (season) {
        if (
          pkg.suitableSeasons?.some(
            (s) => s.toLowerCase() === 'all-year' || s.toLowerCase() === season.toLowerCase()
          )
        ) {
          score += 8;
          matchReasons.push(`Ideal ${season} weather conditions`);
        }
      } else if (month && pkg.suitableMonths?.some((m) => m.toLowerCase() === month.toLowerCase())) {
        score += 8;
        matchReasons.push(`Prime weather in ${month}`);
      }

      // 8. Accessibility / Special conditions (up to +12)
      if (normalizedAccessibility.length > 0) {
        const pkgAccess = (pkg.accessibilityFeatures || []).map((a) => a.toLowerCase());
        const matchedAccess = normalizedAccessibility.filter((need) =>
          pkgAccess.some((pa) => pa.includes(need) || need.includes(pa))
        );
        if (matchedAccess.length > 0) {
          score += 12;
          matchReasons.push(`Includes special condition support (${matchedAccess.join(', ')})`);
        } else {
          score -= 12;
        }
      }

      // Rating bonus
      if (pkg.rating >= 4.7) score += 4;
      if (pkg.availability?.status === 'Sold Out') score -= 25;

      const clampedScore = Math.max(25, Math.min(99, Math.round(score)));

      if (matchReasons.length === 0) {
        matchReasons.push(`${pkg.rating}★ rated ${pkg.category} package by ${pkg.agency?.name || 'Verified Agency'}`);
      }

      return {
        ...pkg,
        matchScore: clampedScore,
        matchReasons,
      };
    });

  return scored.sort((a, b) => b.matchScore - a.matchScore || b.rating - a.rating);
}

module.exports = { scoreAndMatchPackages };
