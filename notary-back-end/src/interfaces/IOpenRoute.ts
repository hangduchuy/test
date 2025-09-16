'use strict';

export interface IGeometry {
  type: string;
  coordinates: [number, number] | [number, number][];
}

export interface IGeoFeatureProps {
  id: string;
  confidence: number;
}

export interface IGeoFeature {
  type: string;
  geometry: IGeometry;
  properties: IGeoFeatureProps;
}

export interface IGeoProfile {
  type: string;
  features: IGeoFeature[];
  bbox: number[];
}

export interface IDirStep {
  distance: number;
  duration: number;
  instruction: string;
  type: string;
  way_points: number[];
}

export interface IDirSegment {
  distance: number;
  duration: number;
  ascent: number;
  avgspeed: number;
  descent: number;
  detourfactor: number;
  percentage: number;
  steps: IDirStep[];
}

export interface IRouteSummary {
  distance: number;
  duration: number;
  ascent: number;
  descent: number;
}

export interface IDirRoute {
  segments: IDirSegment[];
  summary: IRouteSummary;
  bbox: number[];
}

export interface IDirProfile {
  type: string;
  routes: IDirRoute[];
  bbox: number[];
}
