import React, { useState } from 'react';
import { Home, MapPin, AlertCircle } from 'lucide-react';

// ============================================================
// DÉTECTEUR DE DEALS IMMOBILIERS — Composant principal unique
// ============================================================

const RealEstateDetector = () => {
  const [properties, setProperties] = useState([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analyzed, setAnalyzed] = useState(false);

  // ============================================================
  // DONNÉES SIMULÉES — 5 biens avec caractéristiques variées
  // ============================================================
  const rawProperties = [
    {
      id: 1,
      titre: 'Studio — Roubaix Centre',
      localisation: 'Roubaix, Nord (59)',
      transport: 'Métro ligne 2 · Grand Place (4 min)',
      surface: 28,
      dpe: 'C',
      prixAchat: 38000,
      prixMarche: 52000,
      loyerMensuel: 530,
      charges: 80,
      annonce: '#',
    },
    {
      id: 2,
      titre: 'Appartement T2 — Lille Wazemmes',
      localisation: 'Lille, Nord (59)',
      transport: 'Métro ligne 2 · Gambetta (5 min)',
      surface: 48,
      dpe: 'A',
      prixAchat: 128000,
      prixMarche: 142000,
      loyerMensuel: 910,
      charges: 180,
      annonce: '#',
    },
    {
      id: 3,
      titre: 'Appartement T3 — Nantes Dervallières',
      localisation: 'Nantes, Loire-Atlantique (44)',
      transport: 'Tram ligne 3 · Gare Maritime (7 min)',
      surface: 65,
      dpe: 'E',
      prixAchat: 235000,
      prixMarche: 248000,
      loyerMensuel: 1060,
      charges: 280,
      annonce: '#',
    },
    {
      id: 4,
      titre: 'Appartement T2 — Paris 20ème',
      localisation: 'Paris 20ème, Île-de-France (75)',
      transport: 'Métro ligne 11 · Télégraphe (3 min)',
      surface: 35,
      dpe: 'D',
      prixAchat: 320000,
      prixMarche: 333000,
      loyerMensuel: 1100,
      charges: 250,
      annonce: '#',
    },
    {
      id: 5,
      titre: 'Appartement T2 — Lyon 6ème',
      localisation: 'Lyon 6ème, Rhône (69)',
      transport: 'Métro ligne A · Foch (6 min)',
      surface: 40,
      dpe: 'G',
      prixAchat: 280000,
      prixMarche: 282000,
      loyerMensuel: 850,
      charges: 220,
      annonce: '#',
    },
  ];

  // ============================================================
  // CALCULS FINANCIERS
  // ============================================================

  // Mensualité crédit (20 ans, taux annuel 4%)
  const calculerMensualite = (prix) => {
    const tauxMensuel = 0.04 / 12;
    const n = 240; // 20 ans × 12 mois
    return prix * (tauxMensuel * Math.pow(1 + tauxMensuel, n)) /
           (Math.pow(1 + tauxMensuel, n) - 1);
  };

  // Rentabilité brute : (loyer annuel / prix achat) × 100
  const calculerRentaBrute = (loyer, prix) => (loyer * 12 / prix) * 100;

  // Rentabilité nette approchée : on soustrait les charges annuelles
  const calculerRentaNette = (loyer, prix, charges) =>
    ((loyer - charges) * 12 / prix) * 100;

  // Cashflow mensuel : loyer − mensualité crédit − charges
  const calculerCashflow = (loyer, mensualite, charges) =>
    Math.round(loyer - mensualite - charges);

  // ============================================================
  // SYSTÈME DE SCORING (100 points au total)
  // ============================================================

  // Critère 1 — Rentabilité brute (25 pts max)
  const scorerRentabilite = (rentaBrute) => {
    if (rentaBrute >= 8) return 25;
    if (rentaBrute >= 6) return 15;
    if (rentaBrute >= 4) return 8;
    return 0;
  };

  // Critère 2 — Décote vs prix marché (25 pts max)
  const scorerDecote = (prixAchat, prixMarche) => {
    const decotePct = ((prixMarche - prixAchat) / prixMarche) * 100;
    if (decotePct >= 10) return 25;
    if (decotePct >= 5)  return 15;
    if (decotePct >= 2)  return 8;
    return 0;
  };

  // Critère 3 — Surface (30 pts max)
  const scorerSurface = (surface) => {
    if (surface >= 50) return 30;
    if (surface >= 35) return 20;
    if (surface >= 25) return 10;
    return 0;
  };

  // Critère 4 — DPE (10 pts max)
  const scorerDpe = (dpe) => {
    if (['A', 'B', 'C'].includes(dpe)) return 10;
    if (dpe === 'D') return 6;
    if (dpe === 'E') return 3;
    return 0; // F ou G
  };

  // Critère 5 — Cashflow (10 pts max)
  const scorerCashflow = (cashflow) => {
    if (cashflow >= 200) return 10;
    if (cashflow > 0)   return 5;
    return 0;
  };

  // Attribution du badge selon score total
  const calculerBadge = (score) => {
    if (score >= 80) return {
      label: '🔥 Deal Exceptionnel',
      bg: 'bg-red-100', border: 'border-red-400', text: 'text-red-700',
    };
    if (score >= 65) return {
      label: '⭐ Très Bon Plan',
      bg: 'bg-green-100', border: 'border-green-400', text: 'text-green-700',
    };
    if (score >= 50) return {
      label: '✅ Intéressant',
      bg: 'bg-blue-100', border: 'border-blue-400', text: 'text-blue-700',
    };
    return {
      label: '👀 À Étudier',
      bg: 'bg-orange-100', border: 'border-orange-400', text: 'text-orange-700',
    };
  };

  // ============================================================
  // FORMATAGE DES NOMBRES (convention française)
  // ============================================================

  // Ex : 185000 → "185 000 €"
  const formatPrix = (valeur) =>
    new Intl.NumberFormat('fr-FR').format(Math.round(valeur)) + ' €';

  // Ex : 5.82 → "5,8%"
  const formatPourcent = (valeur) =>
    valeur.toFixed(1).replace('.', ',') + '%';

  // Ex : 125 → "+125 €" | -50 → "-50 €"
  const formatCashflow = (cf) =>
    (cf > 0 ? '+' : '') + Math.round(cf).toLocaleString('fr-FR') + ' €';

  // ============================================================
  // ANALYSE PRINCIPALE — déclenchée au clic
  // ============================================================
  const analyzeProperties = () => {
    setIsAnalyzing(true);

    // Simulation d'un appel réseau (2 secondes)
    setTimeout(() => {
      const results = rawProperties.map((prop) => {
        const mensualite  = calculerMensualite(prop.prixAchat);
        const rentaBrute  = calculerRentaBrute(prop.loyerMensuel, prop.prixAchat);
        const rentaNette  = calculerRentaNette(prop.loyerMensuel, prop.prixAchat, prop.charges);
        const cashflow    = calculerCashflow(prop.loyerMensuel, mensualite, prop.charges);
        const decote      = ((prop.prixMarche - prop.prixAchat) / prop.prixMarche) * 100;
        const prixM2      = prop.prixAchat / prop.surface;

        const scoreRenta   = scorerRentabilite(rentaBrute);
        const scoreDecote  = scorerDecote(prop.prixAchat, prop.prixMarche);
        const scoreSurface = scorerSurface(prop.surface);
        const scoreDpe     = scorerDpe(prop.dpe);
        const scoreCf      = scorerCashflow(cashflow);
        const scoreTotal   = scoreRenta + scoreDecote + scoreSurface + scoreDpe + scoreCf;

        return {
          ...prop,
          mensualite,
          rentaBrute,
          rentaNette,
          cashflow,
          decote,
          prixM2,
          scoreRenta,
          scoreDecote,
          scoreSurface,
          scoreDpe,
          scoreCf,
          scoreTotal,
          badge: calculerBadge(scoreTotal),
        };
      });

      // Tri par score décroissant — du meilleur deal au moins bon
      results.sort((a, b) => b.scoreTotal - a.scoreTotal);

      setProperties(results);
      setIsAnalyzing(false);
      setAnalyzed(true);
    }, 2000);
  };

  // ============================================================
  // RENDU
  // ============================================================
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-4 md:p-8">
      <div className="max-w-5xl mx-auto">

        {/* ── En-tête ── */}
        <div className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-2">
            🏠 Détecteur de Deals Immobiliers
          </h1>
          <p className="text-gray-600 text-base md:text-lg">
            Analysez et scorez automatiquement les meilleures opportunités d'investissement
          </p>
        </div>

        {/* ── Bouton principal ── */}
        <div className="text-center mb-8">
          <button
            onClick={analyzeProperties}
            disabled={isAnalyzing}
            className="bg-gradient-to-r from-blue-600 to-purple-600 text-white font-bold
                       py-4 px-12 rounded-2xl shadow-xl hover:shadow-2xl
                       transition-all text-lg md:text-xl
                       disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {isAnalyzing ? '⚡ Analyse en cours...' : '🔍 Analyser le marché'}
          </button>
        </div>

        {/* ── Section "Comment ça marche" (état initial) ── */}
        {!analyzed && !isAnalyzing && (
          <div className="bg-white rounded-2xl shadow-lg p-6 mb-8">
            <div className="flex items-center mb-4 gap-2">
              <AlertCircle className="text-blue-500 shrink-0" size={22} />
              <h2 className="text-lg md:text-xl font-bold text-gray-800">
                Comment ça marche ?
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {[
                {
                  num: '1', titre: 'Rentabilité Brute', pts: '25 pts',
                  desc: '≥8% → 25 · ≥6% → 15 · ≥4% → 8',
                },
                {
                  num: '2', titre: 'Décote Marché', pts: '25 pts',
                  desc: '≥10% → 25 · ≥5% → 15 · ≥2% → 8',
                },
                {
                  num: '3', titre: 'Surface', pts: '30 pts',
                  desc: '≥50m² → 30 · ≥35m² → 20 · ≥25m² → 10',
                },
                {
                  num: '4', titre: 'DPE', pts: '10 pts',
                  desc: 'A/B/C → 10 · D → 6 · E → 3 · F/G → 0',
                },
                {
                  num: '5', titre: 'Cashflow', pts: '10 pts',
                  desc: '≥200€ → 10 · >0€ → 5 · négatif → 0',
                },
              ].map((c) => (
                <div key={c.num} className="bg-blue-50 rounded-xl p-4 text-center">
                  <div className="text-2xl font-bold text-blue-600 mb-1">C{c.num}</div>
                  <div className="font-semibold text-gray-700 text-sm mb-1">{c.titre}</div>
                  <div className="text-blue-500 font-bold text-xs mb-2">{c.pts}</div>
                  <div className="text-gray-400 text-xs leading-relaxed">{c.desc}</div>
                </div>
              ))}
            </div>

            {/* Légende des badges */}
            <div className="mt-5 pt-4 border-t border-gray-100">
              <p className="text-xs text-gray-500 text-center mb-3 font-medium uppercase tracking-wide">
                Attribution des badges
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                {[
                  { label: '🔥 Deal Exceptionnel', range: '80–100', cls: 'bg-red-100 text-red-700 border-red-300' },
                  { label: '⭐ Très Bon Plan',     range: '65–79',  cls: 'bg-green-100 text-green-700 border-green-300' },
                  { label: '✅ Intéressant',        range: '50–64',  cls: 'bg-blue-100 text-blue-700 border-blue-300' },
                  { label: '👀 À Étudier',          range: '< 50',   cls: 'bg-orange-100 text-orange-700 border-orange-300' },
                ].map((b) => (
                  <span key={b.label}
                        className={`border rounded-lg px-3 py-1 text-xs font-semibold ${b.cls}`}>
                    {b.label} <span className="font-normal opacity-70">({b.range})</span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── État initial (icône Home) ── */}
        {!analyzed && !isAnalyzing && (
          <div className="text-center py-16 text-gray-300">
            <Home size={96} className="mx-auto mb-4" />
            <p className="text-lg text-gray-400">
              Cliquez sur « Analyser le marché » pour découvrir les deals
            </p>
          </div>
        )}

        {/* ── Loader ── */}
        {isAnalyzing && (
          <div className="text-center py-20">
            <div className="text-6xl mb-6 animate-pulse">🔍</div>
            <p className="text-xl font-semibold text-blue-600 mb-2">
              Analyse du marché en cours…
            </p>
            <p className="text-gray-400">
              Calcul des indicateurs financiers · Scoring des biens
            </p>
          </div>
        )}

        {/* ── Résultats ── */}
        {analyzed && (
          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">
              📊 Résultats — {properties.length} biens analysés &amp; classés
            </h2>
            <div className="space-y-6">
              {properties.map((prop, index) => (
                <PropertyCard
                  key={prop.id}
                  property={prop}
                  rank={index + 1}
                  formatPrix={formatPrix}
                  formatPourcent={formatPourcent}
                  formatCashflow={formatCashflow}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// ============================================================
// COMPOSANT — Carte d'un bien immobilier
// ============================================================
const PropertyCard = ({ property: p, rank, formatPrix, formatPourcent, formatCashflow }) => {
  const positif = p.cashflow > 0;

  return (
    <div className={`bg-white rounded-2xl shadow-lg hover:shadow-xl transition-shadow
                     p-6 border-l-4 ${p.badge.border}`}>

      {/* ── Ligne supérieure : titre + prix + badge ── */}
      <div className="flex flex-col md:flex-row md:items-start gap-4 mb-5">

        {/* Titre + métadonnées */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-gray-300 font-bold text-lg shrink-0">#{rank}</span>
            <h3 className="text-lg md:text-xl font-bold text-gray-800 leading-tight">
              {p.titre}
            </h3>
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-gray-500">
            <span className="flex items-center gap-1">
              <MapPin size={13} className="text-red-400 shrink-0" />
              {p.localisation}
            </span>
            <span>🚇 {p.transport}</span>
            <span>📐 {p.surface} m²</span>
            <span>🏷️ DPE {p.dpe}</span>
          </div>
        </div>

        {/* Prix */}
        <div className="text-right shrink-0">
          <div className="text-2xl md:text-3xl font-bold text-blue-600">
            {formatPrix(p.prixAchat)}
          </div>
          <div className="text-sm text-gray-400">
            {formatPrix(p.prixM2)}/m²
          </div>
          <div className="text-sm font-semibold text-green-600">
            -{formatPourcent(p.decote)} vs marché
          </div>
        </div>

        {/* Badge score */}
        <div className={`${p.badge.bg} border-2 ${p.badge.border} rounded-xl p-3
                         text-center shrink-0 min-w-[128px]`}>
          <div className={`font-bold text-sm ${p.badge.text} leading-tight`}>
            {p.badge.label}
          </div>
          <div className={`text-3xl font-bold ${p.badge.text} mt-1`}>
            {p.scoreTotal}
            <span className="text-base font-normal">/100</span>
          </div>
        </div>
      </div>

      {/* ── Indicateurs financiers (4 colonnes) ── */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
        <div className="bg-gray-50 rounded-xl p-3 text-center">
          <div className="text-xs text-gray-400 mb-1">Rentabilité Brute</div>
          <div className="text-lg font-bold text-gray-700">
            {formatPourcent(p.rentaBrute)}
          </div>
        </div>
        <div className="bg-green-50 rounded-xl p-3 text-center">
          <div className="text-xs text-gray-400 mb-1">Rentabilité Nette</div>
          <div className="text-lg font-bold text-green-600">
            {formatPourcent(p.rentaNette)}
          </div>
        </div>
        <div className="bg-gray-50 rounded-xl p-3 text-center">
          <div className="text-xs text-gray-400 mb-1">Loyer / mois</div>
          <div className="text-lg font-bold text-gray-700">
            {formatPrix(p.loyerMensuel)}
          </div>
        </div>
        <div className={`${positif ? 'bg-green-50' : 'bg-red-50'} rounded-xl p-3 text-center`}>
          <div className="text-xs text-gray-400 mb-1">Cashflow</div>
          <div className={`text-lg font-bold ${positif ? 'text-green-600' : 'text-red-600'}`}>
            {formatCashflow(p.cashflow)}
          </div>
        </div>
      </div>

      {/* ── Détails crédit (encadré bleu) ── */}
      <div className="bg-blue-50 rounded-xl p-4 mb-4">
        <div className="text-sm text-gray-700">
          💰 <strong>Mensualité crédit (20 ans, 4 %) :</strong>{' '}
          {formatPrix(p.mensualite)}
        </div>
        <div className={`text-sm font-semibold mt-1
                         ${positif ? 'text-green-600' : 'text-red-600'}`}>
          Cashflow mensuel : {formatCashflow(p.cashflow)}
        </div>
      </div>

      {/* ── Détail du scoring (mini-tableau) ── */}
      <div className="mb-4">
        <div className="flex flex-wrap gap-2">
          {[
            { label: 'C1 Rentabilité', score: p.scoreRenta, max: 25 },
            { label: 'C2 Décote',      score: p.scoreDecote, max: 25 },
            { label: 'C3 Surface',     score: p.scoreSurface, max: 30 },
            { label: 'C4 DPE',         score: p.scoreDpe, max: 10 },
            { label: 'C5 Cashflow',    score: p.scoreCf, max: 10 },
          ].map((c) => (
            <div key={c.label}
                 className="flex items-center gap-1 bg-gray-100 rounded-lg px-2 py-1">
              <span className="text-xs text-gray-500">{c.label}</span>
              <span className="text-xs font-bold text-gray-700">
                {c.score}/{c.max}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* ── Boutons d'action ── */}
      <div className="grid grid-cols-2 gap-3">
        <a
          href={p.annonce}
          className="bg-gradient-to-r from-blue-600 to-blue-700 text-white text-center
                     py-3 rounded-xl font-semibold text-sm
                     hover:from-blue-700 hover:to-blue-800 transition-all"
        >
          📋 Voir l'annonce
        </a>
        <button
          className="bg-gray-100 text-gray-700 py-3 rounded-xl font-semibold text-sm
                     hover:bg-gray-200 transition-all"
        >
          📊 Analyse complète
        </button>
      </div>
    </div>
  );
};

export default RealEstateDetector;
