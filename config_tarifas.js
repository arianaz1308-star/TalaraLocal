// ============================================================
// TalaraMove – Configuración Central de Tarifas y Rutas
// Este archivo es la FUENTE ÚNICA de datos de precios/rutas
// para toda la aplicación. Se incluye en cada pantalla.
// ============================================================

const TM = (function(){
  'use strict';

  // Coordenadas GPS reales
  const COORDS = {
    talara:   [-4.5769, -81.2719],
    negritos: [-4.5206, -81.3060],
    lobitos:  [-4.4568, -81.2823],
    organos:  [-4.1726, -81.1354],
    alto:     [-4.2612, -81.2148]
  };

  // Polilíneas reales de cada ruta (coordenadas intermedias)
  const POLYLINES = {
    1: [ // Talara → Negritos
      [-4.5769,-81.2719],[-4.5685,-81.2745],[-4.5601,-81.2810],
      [-4.5510,-81.2880],[-4.5390,-81.2940],[-4.5206,-81.3060]
    ],
    2: [ // Talara → Lobitos
      [-4.5769,-81.2719],[-4.5685,-81.2745],[-4.5510,-81.2880],
      [-4.5180,-81.2910],[-4.4870,-81.2860],[-4.4568,-81.2823]
    ],
    3: [ // Talara → Los Órganos
      [-4.5769,-81.2719],[-4.5400,-81.2600],[-4.4900,-81.2400],
      [-4.4200,-81.2000],[-4.3400,-81.1700],[-4.2600,-81.1500],[-4.1726,-81.1354]
    ],
    4: [ // Talara → El Alto
      [-4.5769,-81.2719],[-4.5400,-81.2600],[-4.4900,-81.2400],
      [-4.4000,-81.2300],[-4.3300,-81.2200],[-4.2612,-81.2148]
    ]
  };

  // Colores de ruta en el mapa
  const ROUTE_COLORS = {
    1: '#EF4444', // Rojo
    2: '#3B82F6', // Azul
    3: '#10B981', // Verde
    4: '#F59E0B'  // Amarillo
  };

  // Paradas oficiales
  const STOPS = {
    1: [
      {name:'Terminal Talara',   coord:[-4.5769,-81.2719]},
      {name:'Grifo Central',     coord:[-4.5601,-81.2810]},
      {name:'Plaza Negritos',    coord:[-4.5206,-81.3060]}
    ],
    2: [
      {name:'Terminal Talara',   coord:[-4.5769,-81.2719]},
      {name:'Cruce Lobitos',     coord:[-4.5180,-81.2910]},
      {name:'Playa Lobitos',     coord:[-4.4568,-81.2823]}
    ],
    3: [
      {name:'Terminal Talara',   coord:[-4.5769,-81.2719]},
      {name:'Desvío Cabo Blanco',coord:[-4.4200,-81.2000]},
      {name:'Máncora Sur',       coord:[-4.2600,-81.1500]},
      {name:'Los Órganos Centro',coord:[-4.1726,-81.1354]}
    ],
    4: [
      {name:'Terminal Talara',   coord:[-4.5769,-81.2719]},
      {name:'Cruce Panamericana',coord:[-4.4000,-81.2300]},
      {name:'El Alto Centro',    coord:[-4.2612,-81.2148]}
    ]
  };

  // Nombres de ruta
  const ROUTE_NAMES = {
    1: 'Talara → Negritos',
    2: 'Talara → Lobitos',
    3: 'Talara → Los Órganos',
    4: 'Talara → El Alto'
  };

  // Duración de cada ruta
  const ROUTE_DURATION = {
    1: '45 min',
    2: '35 min',
    3: '1h 10 min',
    4: '50 min'
  };

  // Frecuencia
  const ROUTE_FREQUENCY = {
    1: 'Cada 30 min',
    2: 'Cada 45 min',
    3: 'Cada hora',
    4: 'Cada 40 min'
  };

  // Geocerca – Radio en km para validar usuario
  const GEOCERCA_RADIUS_KM = 15;
  const GEOCERCA_CENTERS = [
    {name:'Talara',   coord:[-4.5769,-81.2719]},
    {name:'Negritos', coord:[-4.5206,-81.3060]},
    {name:'Lobitos',  coord:[-4.4568,-81.2823]},
    {name:'Los Órganos',coord:[-4.1726,-81.1354]},
    {name:'El Alto',  coord:[-4.2612,-81.2148]}
  ];

  // ========== PRICING ENGINE ==========
  function getHorarioType() {
    const h = new Date().getHours();
    const m = new Date().getMinutes();
    if (h >= 6 && h < 22) return 'normal';
    if (h >= 22 || (h === 22 && m >= 1)) return 'nocturno';
    return 'madrugada'; // 0:00 – 5:59
  }

  function getPrices() {
    const tipo = getHorarioType();
    if (tipo === 'normal') {
      return {1:3, 2:7, 3:9, 4:8, tipo:'normal', label:'☀️ Normal (6:00 - 22:00)'};
    } else if (tipo === 'nocturno') {
      return {1:5, 2:12, 3:16, 4:14, tipo:'nocturno', label:'🌙 Nocturno (22:01 - 23:59)'};
    } else {
      return {1:7, 2:20, 3:20, 4:20, tipo:'madrugada', label:'🌑 Madrugada (00:00 - 5:59)'};
    }
  }

  function getPrice(routeId) {
    return getPrices()[routeId];
  }

  function getPriceFormatted(routeId) {
    return 'S/ ' + getPrice(routeId).toFixed(2);
  }

  // ========== GEOCERCA ==========
  function haversineKm(lat1, lon1, lat2, lon2) {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = Math.sin(dLat/2)*Math.sin(dLat/2) +
              Math.cos(lat1*Math.PI/180)*Math.cos(lat2*Math.PI/180)*
              Math.sin(dLon/2)*Math.sin(dLon/2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  }

  function isInsideGeocerca(lat, lon) {
    for (const center of GEOCERCA_CENTERS) {
      const dist = haversineKm(lat, lon, center.coord[0], center.coord[1]);
      if (dist <= GEOCERCA_RADIUS_KM) return {inside:true, zone:center.name, dist: dist.toFixed(1)};
    }
    return {inside:false, zone:null, dist:null};
  }

  // ========== NOTIFICATION ==========
  let lastHorario = getHorarioType();
  function checkHorarioChange() {
    const current = getHorarioType();
    if (current !== lastHorario) {
      lastHorario = current;
      const p = getPrices();
      const msg = current === 'nocturno'
        ? '🌙 Tarifa nocturna activa – Negritos S/' + p[1]
        : current === 'madrugada'
        ? '🌑 Tarifa especial madrugada activa – Negritos S/' + p[1]
        : '☀️ Tarifa normal restablecida – Negritos S/' + p[1];
      
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('TalaraMove', {body: msg, icon: '🚌'});
      }
      return msg;
    }
    return null;
  }

  // ========== WHATSAPP SHARE ==========
  function shareTrip(routeName, price) {
    const text = encodeURIComponent(
      '🚌 TalaraMove – Viaje seguro\n' +
      '📍 Ruta: ' + routeName + '\n' +
      '💰 Tarifa: S/ ' + price + '\n' +
      '🕐 Hora: ' + new Date().toLocaleTimeString('es-PE') + '\n' +
      '📡 Seguimiento en vivo: https://talaramove.pe/track/' + Math.random().toString(36).substr(2,8)
    );
    window.open('https://wa.me/?text=' + text, '_blank');
  }

  // PUBLIC API
  return {
    COORDS, POLYLINES, ROUTE_COLORS, STOPS,
    ROUTE_NAMES, ROUTE_DURATION, ROUTE_FREQUENCY,
    GEOCERCA_CENTERS, GEOCERCA_RADIUS_KM,
    getHorarioType, getPrices, getPrice, getPriceFormatted,
    isInsideGeocerca, haversineKm,
    checkHorarioChange, shareTrip
  };
})();
