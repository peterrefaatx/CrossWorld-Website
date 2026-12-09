import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import DataCenterLayout from "./DataCenterLayout";
import GlobalResearchWorkspace from "./GlobalResearchWorkspace";
import UniversityExplorer from "./UniversityExplorer";
import FpExplorer from "./FpExplorer";
import EquivalencyCenter from "./EquivalencyCenter";
import AdmissionsHub from "./AdmissionsHub";
import EligibilityAssistant from "./EligibilityAssistant";
import CutoffsCalculator from "./CutoffsCalculator";

export default function DataCenterRoutes() {
  return (
    <Routes>
      <Route element={<DataCenterLayout />}>
        <Route index element={<GlobalResearchWorkspace />} />
        <Route path="universities" element={<UniversityExplorer sector="all" />} />
        <Route path="public-universities" element={<UniversityExplorer sector="public" />} />
        <Route path="private-universities" element={<UniversityExplorer sector="private" />} />
        <Route path="fp" element={<FpExplorer sector="all" />} />
        <Route path="public-fp" element={<FpExplorer sector="public" />} />
        <Route path="private-fp" element={<FpExplorer sector="private" />} />
        <Route path="equivalency" element={<EquivalencyCenter />} />
        <Route path="admissions" element={<AdmissionsHub />} />
        <Route path="eligibility" element={<EligibilityAssistant />} />
        <Route path="cutoffs" element={<CutoffsCalculator />} />
        <Route path="*" element={<Navigate to="/datacenter" replace />} />
      </Route>
    </Routes>
  );
}
