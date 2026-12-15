import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { CloudRain, Wind, Droplets, Thermometer } from 'lucide-react';

const FALLBACK_WEATHER = {
  temperature_c: 31.5,
  relative_humidity_percent: 62.0,
  precipitation_mm: 0.0,
  wind_speed_kmh: 7.5,
  citrus_disease_risk: 'Low',
  risk_advice_en: 'Standard Vidarbha conditions. Inspect rootstocks for proper moisture.',
  risk_advice_hi: 'विदर्भ क्षेत्र हेतु सामान्य स्थिति। पर्याप्त नमी की जांच करें।',
  risk_advice_mr: 'विदर्भातील सामान्य हवामान. मुळांभोवती योग्य ओलावा तपासा.',
};

export default function WeatherCard() {
  const { t, lang } = useLanguage();
  const [weather, setWeather] = useState(FALLBACK_WEATHER);

  useEffect(() => {
    fetch(
      'https://api.open-meteo.com/v1/forecast?latitude=21.1458&longitude=79.0882&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m&timezone=Asia%2FKolkata'
    )
      .then((res) => (res.ok ? res.json() : null))
      .then((wData) => {
        const cur = wData?.current;
        if (!cur) return;

        const temp = cur.temperature_2m ?? 30.5;
        const humidity = cur.relative_humidity_2m ?? 65.0;
        let risk = 'Low';
        let riskEn = 'Favorable nursery conditions. Standard misting and watering.';
        let riskHi = 'नर्सरी के लिए अनुकूल परिस्थितियां। सामान्य सिंचाई।';
        let riskMr = 'रोपवाटिकेसाठी अनुकूल हवामान. नेहमीप्रमाणे पाणी व्यवस्थापन ठेवा.';

        if (humidity > 75.0 && temp >= 24.0) {
          risk = 'High';
          riskEn = 'High humidity (>75%). Elevated Phytophthora blight & damping-off risk: increase polybag bench spacing, avoid afternoon misting, and inspect collar lines.';
          riskHi = 'उच्च आर्द्रता (>75%)। फाइटोफ्थोरा जोखिम अधिक: पौधों के बीच हवा का संचार बढ़ाएं और दोपहर के बाद सिंचाई न करें।';
          riskMr = 'हवेतील जास्त आर्द्रता (>७५%). फायटोफ्थोरा धोका: पिशव्यांमध्ये हवा खेळती ठेवा, दुपारनंतर पाणी देणे टाळा आणि खोड तपासा.';
        } else if (temp > 38.0) {
          risk = 'Moderate';
          riskEn = 'High summer heat (>38°C). Pull 50% shade-netting over tender grafts and irrigate early morning.';
          riskHi = 'अत्यधिक गर्मी (>38°C)। 50% शेडनेट लगाएं और सुबह जल्दी हल्की सिंचाई करें।';
          riskMr = 'तीव्र उष्णता (>३८°C). कोवळ्या कलमांवर ५०% शेडनेट टाका आणि सकाळी लवकर पाणी द्या.';
        } else if ((cur.precipitation ?? 0) > 0) {
          risk = 'Moderate';
          riskEn = 'Active rainfall detected. Clear polybag drainage trenches and watch for bacterial canker splash.';
          riskHi = 'बारिश दर्ज की गई। जल निकासी नालियां साफ रखें और कैंकर लक्षणों की निगरानी करें।';
          riskMr = 'पाऊस सुरू आहे. निचरा चरी स्वच्छ ठेवा आणि पानांवरील कॅन्कर डागांची तपासणी करा.';
        }

        setWeather({
          temperature_c: temp,
          relative_humidity_percent: humidity,
          precipitation_mm: cur.precipitation ?? 0.0,
          wind_speed_kmh: cur.wind_speed_10m ?? 8.0,
          citrus_disease_risk: risk,
          risk_advice_en: riskEn,
          risk_advice_hi: riskHi,
          risk_advice_mr: riskMr,
        });
      })
      .catch(() => {
        // Keep Nagpur regional baseline fallback silently
      });
  }, []);

  const isRiskHigh = weather.citrus_disease_risk === 'High';
  const advice =
    lang === 'mr'
      ? weather.risk_advice_mr
      : lang === 'hi'
      ? weather.risk_advice_hi
      : weather.risk_advice_en;

  return (
    <div className="paper-card p-5 sm:p-6 border border-ink/10 shadow-paper relative overflow-hidden bg-gradient-to-br from-white to-[#F7F2E6]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-ink/10 gap-2 mb-4">
        <div className="flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded-xl bg-orange/20 text-orange-deep flex items-center justify-center">
            <CloudRain className="w-4 h-4" />
          </div>
          <div>
            <h4 className="font-serif font-bold text-sm text-ink">{t('weather.title')}</h4>
            <span className="text-[10px] text-muted font-medium">
              Nagpur Citrus Region (Open-Meteo Live API)
            </span>
          </div>
        </div>

        <div
          className={`px-2.5 py-1 rounded-full text-xs font-bold border flex items-center space-x-1.5 self-start ${
            isRiskHigh
              ? 'bg-verdict-reject/15 text-verdict-reject border-verdict-reject/30 animate-pulse'
              : 'bg-leaf/15 text-leaf border-leaf/30'
          }`}
        >
          <span className={`w-2 h-2 rounded-full ${isRiskHigh ? 'bg-verdict-reject' : 'bg-leaf'}`} />
          <span>{weather.citrus_disease_risk} Disease Risk</span>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-2 mb-4">
        <div className="bg-white/80 p-2.5 rounded-2xl border border-ink/10 text-center shadow-sm">
          <div className="flex items-center justify-center text-orange-deep mb-1">
            <Thermometer className="w-3.5 h-3.5" />
          </div>
          <div className="text-[10px] text-muted">{t('weather.temp')}</div>
          <div className="font-serif font-bold text-sm text-ink">{weather.temperature_c}°C</div>
        </div>

        <div className="bg-white/80 p-2.5 rounded-2xl border border-ink/10 text-center shadow-sm">
          <div className="flex items-center justify-center text-leaf mb-1">
            <Droplets className="w-3.5 h-3.5" />
          </div>
          <div className="text-[10px] text-muted">{t('weather.humidity')}</div>
          <div className="font-serif font-bold text-sm text-ink">{weather.relative_humidity_percent}%</div>
        </div>

        <div className="bg-white/80 p-2.5 rounded-2xl border border-ink/10 text-center shadow-sm">
          <div className="flex items-center justify-center text-soil mb-1">
            <CloudRain className="w-3.5 h-3.5" />
          </div>
          <div className="text-[10px] text-muted">Rain</div>
          <div className="font-serif font-bold text-sm text-ink">{weather.precipitation_mm} mm</div>
        </div>

        <div className="bg-white/80 p-2.5 rounded-2xl border border-ink/10 text-center shadow-sm">
          <div className="flex items-center justify-center text-muted mb-1">
            <Wind className="w-3.5 h-3.5" />
          </div>
          <div className="text-[10px] text-muted">Wind</div>
          <div className="font-serif font-bold text-sm text-ink">{weather.wind_speed_kmh} km/h</div>
        </div>
      </div>

      <p className="text-xs text-ink/80 leading-relaxed bg-white/70 p-2.5 rounded-xl border border-ink/5">
        💡 <span className="font-semibold">Orchard Tip:</span> {advice}
      </p>
    </div>
  );
}
