// carCatalog.js — Six unmistakable original racing silhouettes with distinct handling,
// aerodynamics, braking bite, drift control, and turbo characteristics.

export const SPEED_TO_KMH = 0.355;

export const CAR_CLASSES = [
  { id: 'kurogane-860', name: 'KUROGANE 860', tag: 'TOUGE DRIFT HATCH', bodyStyle: 'hatch860', primaryColor: '#f5f0e3', secondaryColor: '#1b202b', accentColor: '#e63946', windowColor: '#1d2d44', dotColor: '#fff9eb', number: '86', topSpeed: 595, boostSpeed: 648, accel: 396, brakeForce: 560, turnRate: 3.18, baseGrip: 4.95, driftGrip: 1.52, driftSlipBoost: 1.28, length: 78, width: 35, hasPopUpHeadlights: true },
  { id: 'shinku-gt', name: 'SHINKU GT', tag: 'WIDEBODY TURBO GT', bodyStyle: 'widebodyGT', primaryColor: '#e02438', secondaryColor: '#151821', accentColor: '#ffb03a', windowColor: '#182232', dotColor: '#ff4252', number: '07', topSpeed: 618, boostSpeed: 664, accel: 386, brakeForce: 540, turnRate: 2.94, baseGrip: 5.25, driftGrip: 1.84, driftSlipBoost: 1.14, length: 84, width: 41, hasPopUpHeadlights: false },
  { id: 'sora-rx4', name: 'SORA RX-4', tag: 'OPEN-COCKPIT SPEEDSTER', bodyStyle: 'speedsterRX', primaryColor: '#1e74f0', secondaryColor: '#e2eeff', accentColor: '#3ce6ff', windowColor: '#101d30', dotColor: '#48a8ff', number: '14', topSpeed: 608, boostSpeed: 654, accel: 394, brakeForce: 565, turnRate: 3.3, baseGrip: 5.45, driftGrip: 1.7, driftSlipBoost: 1.2, length: 80, width: 36, hasPopUpHeadlights: false },
  { id: 'hayabusa-rs', name: 'HAYABUSA RS', tag: 'QUAD-LAMP RALLY HATCH', bodyStyle: 'rallyRS', primaryColor: '#f0ad22', secondaryColor: '#1f2533', accentColor: '#ffffff', windowColor: '#192230', dotColor: '#ffd04d', number: '55', topSpeed: 590, boostSpeed: 642, accel: 422, brakeForce: 575, turnRate: 3.1, baseGrip: 5.65, driftGrip: 1.92, driftSlipBoost: 1.16, length: 76, width: 39, hasPopUpHeadlights: false },
  { id: 'kaze-v10', name: 'KAZE V10', tag: 'OPEN-WHEEL FORMULA', bodyStyle: 'openWheelF1', primaryColor: '#12b886', secondaryColor: '#151b24', accentColor: '#ffe066', windowColor: '#0e1620', dotColor: '#2de0a8', number: '01', topSpeed: 622, boostSpeed: 668, accel: 405, brakeForce: 600, turnRate: 3.42, baseGrip: 5.85, driftGrip: 2.1, driftSlipBoost: 1.08, length: 86, width: 38, hasPopUpHeadlights: false },
  { id: 'raiden-gtr', name: 'RAIDEN LM-9', tag: 'LONG-TAIL ENDURANCE', bodyStyle: 'enduranceLM', primaryColor: '#8c44ff', secondaryColor: '#f3edff', accentColor: '#ff66c4', windowColor: '#15192a', dotColor: '#b37dff', number: '23', topSpeed: 626, boostSpeed: 672, accel: 382, brakeForce: 545, turnRate: 2.98, baseGrip: 5.3, driftGrip: 1.88, driftSlipBoost: 1.12, length: 88, width: 39, hasPopUpHeadlights: false },
];

export const CAR_ROSTER = CAR_CLASSES;
