import type { LanguageId } from "@/types/benchmark";
import { cn } from "@/lib/utils";

export const carModelByLanguage: Record<LanguageId, { id: string; name: string }> = {
  c: { id: "formula", name: "Formula racer" },
  cpp: { id: "hypercar", name: "Le Mans hypercar" },
  rust: { id: "rally", name: "Rally raid" },
  go: { id: "prototype", name: "Aero prototype" },
  java: { id: "grand-tourer", name: "Grand tourer" },
  csharp: { id: "indy", name: "Indy roadster" },
  kotlin: { id: "concept", name: "Neon concept" },
  swift: { id: "roadster", name: "Open roadster" },
  python: { id: "muscle", name: "Muscle car" },
  javascript: { id: "electric", name: "Electric formula" },
  typescript: { id: "touring", name: "Touring car" },
  ruby: { id: "drift", name: "Drift coupe" },
  php: { id: "stock", name: "Stock racer" },
  dart: { id: "wedge", name: "Electric wedge" },
  scala: { id: "endurance", name: "Endurance prototype" },
};

export function RaceCar({ languageId, color, initials, moving }: { languageId: LanguageId; color: string; initials: string; moving: boolean }) {
  const model = carModelByLanguage[languageId];
  return (
    <div
      className={cn("race-car race-car-3d", `car-model-${model.id}`, moving && "race-car--moving")}
      style={{ "--car-color": color } as React.CSSProperties}
      data-car-model={model.name}
      aria-hidden="true"
    >
      <span className="car-speed-lines"><i /><i /><i /></span>
      <span className="car-launch-smoke"><i /><i /><i /></span>
      <span className="car-ground-shadow" />

      <span className="car-rig">
        <span className="car-floor" />
        <span className="car-rear-wing"><i /><b /></span>
        <span className="car-front-wing"><i /><b /></span>

        <span className="car-wheel car-wheel--rear"><i /></span>
        <span className="car-wheel car-wheel--front"><i /></span>

        <span className="car-body">
          <span className="car-body-highlight" />
          <span className="car-sidepod" />
          <span className="car-nose" />
          <span className="car-cockpit" />
          <span className="car-roof" />
          <span className="car-halo" />
          <span className="car-intake" />
          <span className="car-model-detail" />
          <span className="car-livery-stripe" />
          <span className="car-language-code">{initials}</span>
        </span>

        <span className="car-exhaust" />
      </span>
    </div>
  );
}
