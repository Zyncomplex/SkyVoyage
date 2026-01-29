"use client";

import React, { useState } from 'react';
import styles from './page.module.css';

export default function Home() {
  const [searchState, setSearchState] = useState('idle'); // idle, searching, results
  const [offers, setOffers] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (params: any) => {
    setSearchState('searching');
    setError(null);
    try {
      const response = await fetch('/api/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });
      const data = await response.json();
      if (data.error) {
        setError(data.details?.[0]?.message || data.error);
        setSearchState('idle');
      } else {
        setOffers(data);
        setSearchState('results');
      }
    } catch (err) {
      setError("An unexpected error occurred. Please check your connection.");
      setSearchState('idle');
    }
  };

  return (
    <main className={styles.main}>
      <div className="container">
        <header className={styles.header}>
          <div className={styles.logo}>
            <span className={styles.logoText}>SkyVoyage</span>
            <span className={styles.logoDot}>.co.uk</span>
          </div>
          <nav className={styles.nav}>
            <a href="#">Support</a>
            <a href="#">Manage Booking</a>
          </nav>
        </header>

        <section className={styles.hero}>
          <h1 className={styles.title}>Where to next?</h1>
          <p className={styles.subtitle}>Automated, real-time flight booking for the modern traveler.</p>
        </section>

        <section className={`${styles.searchSection} glass animate-fade-in`}>
          <SearchForm
            onSearch={handleSearch}
            isSearching={searchState === 'searching'}
          />
        </section>

        {error && (
          <div className={styles.errorBanner}>
            <p>{error}</p>
          </div>
        )}

        {searchState === 'searching' && (
          <div className={styles.loadingContainer}>
            <div className={styles.spinner}></div>
            <p>Searching for the best offers...</p>
          </div>
        )}

        {searchState === 'results' && (
          <section className={`${styles.resultsSection} animate-fade-in`}>
            <FlightResults offers={offers} />
          </section>
        )}
      </div>
    </main>
  );
}

function SearchForm({ onSearch, isSearching }: { onSearch: (params: any) => void, isSearching: boolean }) {
  const [origin, setOrigin] = useState('LHR');
  const [destination, setDestination] = useState('JFK');
  const [date, setDate] = useState('2026-06-01');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearch({
      slices: [{ origin, destination, departure_date: date }],
      passengers: [{ type: 'adult' }],
      cabin_class: 'economy'
    });
  };

  return (
    <form className={styles.searchForm} onSubmit={handleSubmit}>
      <div className={styles.formGroup}>
        <label>Origin</label>
        <input
          type="text"
          placeholder="e.g. LHR"
          value={origin}
          onChange={(e) => setOrigin(e.target.value)}
          disabled={isSearching}
        />
      </div>
      <div className={styles.formGroup}>
        <label>Destination</label>
        <input
          type="text"
          placeholder="e.g. JFK"
          value={destination}
          onChange={(e) => setDestination(e.target.value)}
          disabled={isSearching}
        />
      </div>
      <div className={styles.formGroup}>
        <label>Departure Date</label>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          disabled={isSearching}
        />
      </div>
      <div className={styles.formGroup}>
        <label>Passengers</label>
        <select disabled={isSearching}>
          <option>1 Adult</option>
          <option>2 Adults</option>
          <option>3 Adults</option>
        </select>
      </div>
      <button type="submit" className={styles.searchButton} disabled={isSearching}>
        {isSearching ? 'Searching...' : 'Search Flights'}
      </button>
    </form>
  );
}

function FlightResults({ offers }: { offers: any[] }) {
  return (
    <div className={styles.resultsGrid}>
      {offers.map(offer => (
        <div key={offer.id} className={`${styles.offerCard} glass`}>
          <div className={styles.offerHeader}>
            <div className={styles.airlineInfo}>
              {offer.airlineLogo ? (
                <img src={offer.airlineLogo} alt={offer.airlineName} className={styles.airlineLogo} />
              ) : (
                <div className={styles.airlineLogoPlaceholder}></div>
              )}
              <span className={styles.airlineName}>{offer.airlineName}</span>
            </div>
            <span className={styles.price}>{offer.totalCurrency} {offer.totalAmount}</span>
          </div>
          <div className={styles.offerBody}>
            {offer.slices.map((slice: any, idx: number) => (
              <div key={idx} className={styles.routeInfo}>
                <div className={styles.timePoint}>
                  <span className={styles.time}>{new Date(slice.departureTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  <span className={styles.iata}>{slice.origin}</span>
                </div>
                <div className={styles.durationLine}>
                  <span className={styles.duration}>{slice.duration.replace('PT', '').toLowerCase()}</span>
                  <div className={styles.line}></div>
                  <span className={styles.type}>Direct</span>
                </div>
                <div className={styles.timePoint}>
                  <span className={styles.time}>{new Date(slice.arrivalTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  <span className={styles.iata}>{slice.destination}</span>
                </div>
              </div>
            ))}
          </div>
          <div className={styles.offerFooter}>
            <span className={styles.expires}>Expires {new Date(offer.expiresAt).toLocaleTimeString()}</span>
            <button className={styles.selectButton}>Select Flight</button>
          </div>
        </div>
      ))}
    </div>
  );
}
