import type { MissionPreset, YearPreset } from "../types/nasa";

export const MISSION_PRESETS: MissionPreset[] = [
  {
    id: "apollo-11",
    label: "Apollo 11",
    query: "Apollo 11",
    description: "Primeiro pouso tripulado na Lua (1969)",
  },
  {
    id: "james-webb",
    label: "James Webb",
    query: "James Webb",
    description: "Observações infravermelhas do espaço profundo",
  },
  {
    id: "mars",
    label: "Marte",
    query: "Mars",
    description: "Rovers, crateras e horizontes do Planeta Vermelho",
  },
  {
    id: "saturn",
    label: "Saturno",
    query: "Saturn",
    description: "Anéis e luas capturados pela missão Cassini",
  },
  {
    id: "iss",
    label: "ISS",
    query: "International Space Station",
    description: "A Terra vista da Estação Espacial Internacional",
  },
  {
    id: "nebula",
    label: "Nebulosas",
    query: "Nebula",
    description: "Berçários estelares e nuvens cósmicas",
  },
];

export const YEAR_PRESETS: YearPreset[] = [
  { id: "all", label: "Todos os anos", yearStart: "", yearEnd: "" },
  { id: "apollo", label: "Era Apollo (1961–1975)", yearStart: "1961", yearEnd: "1975" },
  { id: "hubble", label: "Era Hubble (1990–2020)", yearStart: "1990", yearEnd: "2020" },
  { id: "webb", label: "Era Webb (2021–2026)", yearStart: "2021", yearEnd: "2026" },
];
