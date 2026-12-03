// carCatalog.js — Eight unmistakable original racing silhouettes with distinct handling,
// gutter-hook agility, ceramic braking bite, drift control, and turbo characteristics.

export const SPEED_TO_KMH = 0.355;

const mk = (id, name, tag, bodyStyle, primaryColor, secondaryColor, accentColor, windowColor, dotColor, number, topSpeed, boostSpeed, accel, brakeForce, turnRate, baseGrip, driftGrip, driftSlipBoost, length, width, hasPopUpHeadlights = false) =>
  ({ id, name, tag, bodyStyle, primaryColor, secondaryColor, accentColor, windowColor, dotColor, number, topSpeed, boostSpeed, accel, brakeForce, turnRate, baseGrip, driftGrip, driftSlipBoost, length, width, hasPopUpHeadlights });

export const CAR_CLASSES = [
  mk('kurogane-860', 'KUROGANE 860', 'TOUGE DRIFT HATCH', 'hatch860', '#f5f0e3', '#1b202b', '#e63946', '#1d2d44', '#fff9eb', '86', 595, 648, 396, 565, 3.22, 4.95, 1.52, 1.32, 78, 35, true),
  mk('shinku-gt', 'SHINKU GT', 'WIDEBODY TURBO GT', 'widebodyGT', '#e02438', '#151821', '#ffb03a', '#182232', '#ff4252', '07', 618, 664, 386, 540, 2.94, 5.25, 1.84, 1.14, 84, 41),
  mk('sora-rx4', 'SORA RX-4', 'OPEN-COCKPIT SPEEDSTER', 'speedsterRX', '#1e74f0', '#e2eeff', '#3ce6ff', '#101d30', '#48a8ff', '14', 608, 654, 394, 565, 3.3, 5.45, 1.7, 1.2, 80, 36),
  mk('hayabusa-rs', 'HAYABUSA RS', 'QUAD-LAMP RALLY HATCH', 'rallyRS', '#f0ad22', '#1f2533', '#ffffff', '#192230', '#ffd04d', '55', 590, 642, 422, 575, 3.12, 5.65, 1.92, 1.18, 76, 39),
  mk('kaze-v10', 'KAZE V10', 'OPEN-WHEEL FORMULA', 'openWheelF1', '#12b886', '#151b24', '#ffe066', '#0e1620', '#2de0a8', '01', 622, 668, 405, 605, 3.42, 5.85, 2.1, 1.08, 86, 38),
  mk('raiden-gtr', 'RAIDEN LM-9', 'LONG-TAIL ENDURANCE', 'enduranceLM', '#8c44ff', '#f3edff', '#ff66c4', '#15192a', '#b37dff', '23', 626, 672, 382, 545, 2.98, 5.3, 1.88, 1.12, 88, 39),
  mk('tengu-kei', 'TENGU KEI-R', 'MICRO TURBO KEI COUPE', 'keiTurbo', '#ff7a29', '#1d222e', '#fff4d4', '#1a2636', '#ff964f', '66', 582, 638, 434, 595, 3.55, 5.55, 1.62, 1.34, 68, 33, true),
  mk('raijin-evx', 'RAIJIN EV-X', 'SPLIT-WING HYPER COUPE', 'hyperEV', '#d9f7ff', '#131d2c', '#00e5ff', '#0d1829', '#5cf0ff', '99', 630, 678, 428, 590, 3.2, 5.6, 1.96, 1.15, 85, 40),
];

export const CAR_ROSTER = CAR_CLASSES;
