import * as NbaLogos from "react-nba-logos";

type TeamBadgeProps = {
  abbreviation: string;
  primaryColor: string;
  secondaryColor: string;
};

const LOGO_MAP = {
  ATL: NbaLogos.ATL,
  BOS: NbaLogos.BOS,
  BRK: NbaLogos.BKN,
  CHO: NbaLogos.CHA,
  CHI: NbaLogos.CHI,
  CLE: NbaLogos.CLE,
  DAL: NbaLogos.DAL,
  DEN: NbaLogos.DEN,
  DET: NbaLogos.DET,
  GSW: NbaLogos.GSW,
  HOU: NbaLogos.HOU,
  IND: NbaLogos.IND,
  LAC: NbaLogos.LAC,
  LAL: NbaLogos.LAL,
  MEM: NbaLogos.MEM,
  MIA: NbaLogos.MIA,
  MIL: NbaLogos.MIL,
  MIN: NbaLogos.MIN,
  NOP: NbaLogos.NOP,
  NYK: NbaLogos.NYK,
  OKC: NbaLogos.OKC,
  ORL: NbaLogos.ORL,
  PHI: NbaLogos.PHI,
  PHO: NbaLogos.PHX,
  POR: NbaLogos.POR,
  SAC: NbaLogos.SAC,
  SAS: NbaLogos.SAS,
  TOR: NbaLogos.TOR,
  UTA: NbaLogos.UTA,
  WAS: NbaLogos.WAS
} as const;

export function TeamBadge({
  abbreviation,
  primaryColor,
  secondaryColor
}: TeamBadgeProps) {
  const Logo = LOGO_MAP[abbreviation as keyof typeof LOGO_MAP];

  return (
    <div
      style={{
        width: 92,
        height: 92,
        borderRadius: "28px",
        display: "grid",
        placeItems: "center",
        background: `linear-gradient(160deg, ${primaryColor}, ${secondaryColor})`,
        boxShadow: "0 18px 36px rgba(16, 24, 40, 0.18)",
        border: "1px solid rgba(255,255,255,0.24)"
      }}
      aria-label={`${abbreviation} logo`}
      role="img"
    >
      <div
        style={{
          width: 72,
          height: 72,
          borderRadius: 22,
          display: "grid",
          placeItems: "center",
          background: "rgba(255,255,255,0.9)"
        }}
      >
        {Logo ? <Logo size={54} /> : <strong>{abbreviation}</strong>}
      </div>
    </div>
  );
}
