import { useEffect, useRef, useState } from 'react';
import { Scale, Star, X } from 'lucide-react';
import { useCompare } from '../context/CompareContext';
import { api } from '../services/api';

export default function CompareDrawer() {
  const { selectedIds, compareOpen, setCompareOpen, clearCompare, toggleCompare } = useCompare();
  const dialogRef = useRef(null);
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (compareOpen && selectedIds.length >= 2) {
      setLoading(true);
      api
        .comparePackages(selectedIds)
        .then((res) => setPackages(res.data.packages || []))
        .catch(() => setPackages([]))
        .finally(() => setLoading(false));

      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [compareOpen, selectedIds]);

  return (
    <>
      {selectedIds.length > 0 && (
        <aside className="compare-tray no-print" aria-label="Package Comparison Bar">
          <Scale size={18} aria-hidden="true" />
          <span style={{ fontSize: '0.88rem', fontWeight: 600 }}>
            {selectedIds.length} package{selectedIds.length > 1 ? 's' : ''} selected
          </span>
          <button
            type="button"
            className="btn-pill btn-coral"
            disabled={selectedIds.length < 2}
            onClick={() => setCompareOpen(true)}
          >
            Compare Side-by-Side
          </button>
          <button
            type="button"
            className="btn-pill btn-outline"
            style={{ padding: '0.35rem 0.65rem' }}
            onClick={clearCompare}
            aria-label="Clear comparison selection"
          >
            Clear
          </button>
        </aside>
      )}

      <dialog
        ref={dialogRef}
        className="tripnext-dialog"
        aria-labelledby="compare-dialog-title"
        onClose={() => setCompareOpen(false)}
        style={{ width: 'min(1100px, calc(100vw - 2rem))' }}
      >
        <div className="dialog-header">
          <h1 id="compare-dialog-title" style={{ fontSize: '1.2rem' }}>
            Side-by-Side Agency Package Comparison
          </h1>
          <button
            type="button"
            className="btn-pill btn-outline"
            onClick={() => setCompareOpen(false)}
            aria-label="Close comparison dialog"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>

        <div className="dialog-content">
          {loading ? (
            <p>Loading comparison matrix...</p>
          ) : packages.length < 2 ? (
            <p>Select at least 2 agency packages to compare side by side.</p>
          ) : (
            <div className="table-wrapper" tabIndex={0} role="region" aria-label="Package comparison table">
              <table className="data-table">
                <caption className="visually-hidden">
                  Detailed side-by-side comparison of selected tour packages
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Comparison Metric</th>
                    {packages.map((p) => (
                      <th scope="col" key={p._id}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                          <span>{p.title}</span>
                          <button
                            type="button"
                            className="btn-pill btn-outline"
                            style={{ padding: '0.2rem 0.45rem', fontSize: '0.72rem' }}
                            onClick={() => toggleCompare(p._id)}
                          >
                            Remove
                          </button>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th scope="row">Travel Agency</th>
                    {packages.map((p) => (
                      <td key={p._id}>
                        <strong>{p.agency?.name}</strong>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                          {p.agency?.headquarters}
                        </div>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th scope="row">Price per Person</th>
                    {packages.map((p) => (
                      <td key={p._id}>
                        <strong style={{ fontSize: '1.1rem', color: 'var(--brand-ocean)' }}>
                          ${Number(p.pricePerPerson).toLocaleString()}
                        </strong>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th scope="row">Duration & Destination</th>
                    {packages.map((p) => (
                      <td key={p._id}>
                        {p.durationDays} Days / {p.durationNights} Nights — {p.destinationName}, {p.country}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th scope="row">Rating & Reviews</th>
                    {packages.map((p) => (
                      <td key={p._id}>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', fontWeight: 700 }}>
                          <Star size={14} fill="#f5b318" color="#f5b318" aria-hidden="true" />
                          {p.rating} ({p.reviewsCount} reviews)
                        </span>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th scope="row">Availability</th>
                    {packages.map((p) => (
                      <td key={p._id}>
                        <span className="tag-pill green">
                          {p.availability?.status} ({p.availability?.seatsLeft ?? 10} slots left)
                        </span>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th scope="row">Situation & Group Fit</th>
                    {packages.map((p) => (
                      <td key={p._id}>{(p.travelTypes || []).join(', ')}</td>
                    ))}
                  </tr>
                  <tr>
                    <th scope="row">Accessibility & Pace</th>
                    {packages.map((p) => (
                      <td key={p._id}>
                        <div>Pace: <strong>{p.paceLevel}</strong></div>
                        <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                          {(p.accessibilityFeatures || []).join(', ') || 'Standard'}
                        </div>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th scope="row">Inclusions</th>
                    {packages.map((p) => (
                      <td key={p._id}>
                        <ul style={{ margin: 0, paddingLeft: '1rem', fontSize: '0.84rem' }}>
                          {(p.inclusions || []).map((inc) => (
                            <li key={inc}>{inc}</li>
                          ))}
                        </ul>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th scope="row">Itinerary Highlights</th>
                    {packages.map((p) => (
                      <td key={p._id}>
                        <ul style={{ margin: 0, paddingLeft: '1rem', fontSize: '0.84rem' }}>
                          {(p.itineraryHighlights || []).map((h) => (
                            <li key={h.day}>
                              <strong>Day {h.day}:</strong> {h.title}
                            </li>
                          ))}
                        </ul>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </div>
      </dialog>
    </>
  );
}
