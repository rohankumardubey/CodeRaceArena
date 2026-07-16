import { cn } from "@/lib/utils";

export function RaceCar({ color, initials, moving }: { color: string; initials: string; moving: boolean }) {
  return (
    <div
      className={cn("race-car race-car-3d", moving && "race-car--moving")}
      style={{ "--car-color": color } as React.CSSProperties}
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
          <span className="car-halo" />
          <span className="car-livery-stripe" />
          <span className="car-language-code">{initials}</span>
        </span>

        <span className="car-exhaust" />
      </span>
    </div>
  );
}
