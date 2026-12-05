import { createContext, useContext, useState } from 'react';

const ScanContext = createContext(null);

export function ScanProvider({ children }) {
  const [crop, setCrop] = useState(null);
  const [soil, setSoil] = useState(null);
  const [weather, setWeather] = useState(null);
  const [report, setReport] = useState('');
  const [reportLanguage, setReportLanguage] = useState('en');

  const clearPhotosAndReport = () => {
    setCrop(null);
    setSoil(null);
    setWeather(null);
    setReport('');
    setReportLanguage('en');
  };

  const value = {
    crop,
    setCrop,
    soil,
    setSoil,
    weather,
    setWeather,
    report,
    setReport,
    reportLanguage,
    setReportLanguage,
    clearPhotosAndReport
  };

  return <ScanContext.Provider value={value}>{children}</ScanContext.Provider>;
}

export function useScan() {
  return useContext(ScanContext);
}
