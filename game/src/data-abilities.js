// data-abilities.js — the 36 abilities every unit class draws from.
// kind: dmg | aoe | heal | push | buff | drain. power is added to the
// user's attack (or healed flat), range is Manhattan tiles, cd rounds.

export const ABILITIES = [
  { id: 'gatecall',   name: 'Gatecall',       kind: 'gate',  power: 0,  range: 3, cd: 3, desc: 'Open a floodgate from 3 tiles away: water rises now.' },
  { id: 'surgepush',  name: 'Surge Push',     kind: 'push',  power: 4,  range: 1, cd: 2, desc: 'Shove a foe 2 tiles downhill and bruise it.' },
  { id: 'sluicecut',  name: 'Sluice Cut',     kind: 'dmg',   power: 5,  range: 1, cd: 2, desc: 'A heavy cut along the channel line.' },
  { id: 'reedshot',   name: 'Reed Shot',      kind: 'dmg',   power: 3,  range: 4, cd: 2, desc: 'A reed arrow that ignores low cover.' },
  { id: 'bankguard',  name: 'Bank Guard',     kind: 'buff',  power: 3,  range: 0, cd: 3, desc: '+3 defense until your next turn.' },
  { id: 'mendnet',    name: 'Mend Net',       kind: 'heal',  power: 10, range: 3, cd: 2, desc: 'Patch an ally for 10 HP.' },
  { id: 'pumpblast',  name: 'Pump Blast',     kind: 'aoe',   power: 2,  range: 3, cd: 3, desc: 'Burst of pumped water hits a 3x3 patch.' },
  { id: 'dredge',     name: 'Dredge',         kind: 'drain', power: 4,  range: 2, cd: 3, desc: 'Drag strength out of a foe and drink it.' },
  { id: 'levee',      name: 'Raise Levee',    kind: 'buff',  power: 2,  range: 2, cd: 3, desc: 'An ally gains +2 defense on high ground.' },
  { id: 'undertow',   name: 'Undertow',       kind: 'push',  power: 3,  range: 3, cd: 3, desc: 'Pull a foe 2 tiles toward the deep.' },
  { id: 'spillway',   name: 'Spillway',       kind: 'aoe',   power: 4,  range: 2, cd: 4, desc: 'Open a spillway: heavy splash around a tile.' },
  { id: 'dryfoot',    name: 'Dryfoot Step',   kind: 'buff',  power: 2,  range: 0, cd: 2, desc: '+2 move this turn, water cannot slow you.' },
  { id: 'ironpike',   name: 'Iron Pike',      kind: 'dmg',   power: 6,  range: 2, cd: 3, desc: 'A pike thrust over the front rank.' },
  { id: 'chainhaul',  name: 'Chain Haul',     kind: 'push',  power: 2,  range: 4, cd: 3, desc: 'Hook and haul a foe 2 tiles closer.' },
  { id: 'brinewash',  name: 'Brine Wash',     kind: 'aoe',   power: 3,  range: 4, cd: 3, desc: 'Salt spray stings a 3x3 patch.' },
  { id: 'fielddress', name: 'Field Dressing', kind: 'heal',  power: 14, range: 1, cd: 3, desc: 'Stitch an adjacent ally for 14 HP.' },
  { id: 'wardbell',   name: 'Ward Bell',      kind: 'buff',  power: 2,  range: 3, cd: 3, desc: 'Ring the ward bell: ally +2 defense.' },
  { id: 'millstone',  name: 'Millstone',      kind: 'dmg',   power: 8,  range: 1, cd: 4, desc: 'Drop the millstone. It does not miss often.' },
  { id: 'sluiceaim',  name: 'Sluice Aim',     kind: 'dmg',   power: 4,  range: 5, cd: 3, desc: 'A long shot down the straight channel.' },
  { id: 'sandbag',    name: 'Sandbag Wall',   kind: 'buff',  power: 4,  range: 0, cd: 4, desc: '+4 defense until your next turn.' },
  { id: 'ebbhex',     name: 'Ebb Hex',        kind: 'drain', power: 6,  range: 3, cd: 4, desc: 'The ebb takes their strength; you keep it.' },
  { id: 'floodmark',  name: 'Flood Mark',     kind: 'dmg',   power: 5,  range: 3, cd: 2, desc: 'Mark a foe for the rising water.' },
  { id: 'raftlift',   name: 'Raft Lift',      kind: 'heal',  power: 8,  range: 4, cd: 2, desc: 'Float an ally clear and mend 8 HP.' },
  { id: 'gatewarden', name: 'Warden Oath',    kind: 'buff',  power: 3,  range: 0, cd: 3, desc: 'Sworn to the gate: +3 defense, hold fast.' },
  { id: 'channelcut', name: 'Channel Cut',    kind: 'aoe',   power: 3,  range: 1, cd: 3, desc: 'Cut a channel: splash all around you.' },
  { id: 'pumpprime',  name: 'Pump Prime',     kind: 'gate',  power: 0,  range: 4, cd: 4, desc: 'Prime the pumps: open a gate from 4 tiles.' },
  { id: 'netthrow',   name: 'Net Throw',      kind: 'push',  power: 1,  range: 3, cd: 2, desc: 'Net a foe and drag it 1 tile.' },
  { id: 'heronstrike',name: 'Heron Strike',   kind: 'dmg',   power: 7,  range: 1, cd: 3, desc: 'Still, then sudden: a heron-quick strike.' },
  { id: 'reedwall',   name: 'Reed Wall',      kind: 'buff',  power: 2,  range: 2, cd: 2, desc: 'Woven reeds blunt the next blows: +2 def.' },
  { id: 'deepcall',   name: 'Deep Call',      kind: 'aoe',   power: 5,  range: 4, cd: 4, desc: 'Call the deep up through a 3x3 patch.' },
  { id: 'tollshot',   name: 'Toll Shot',      kind: 'dmg',   power: 4,  range: 4, cd: 2, desc: 'Pay the toll or take the bolt.' },
  { id: 'bankmend',   name: 'Bank Mend',      kind: 'heal',  power: 12, range: 2, cd: 3, desc: 'Mud, cloth and patience: heal 12 HP.' },
  { id: 'siltblind',  name: 'Silt Blind',     kind: 'drain', power: 3,  range: 3, cd: 2, desc: 'Silt in the eyes; strength in your hands.' },
  { id: 'highground', name: 'High Ground',    kind: 'buff',  power: 2,  range: 0, cd: 2, desc: 'Take the bank: +2 attack from above.' },
  { id: 'breach',     name: 'Breach',         kind: 'push',  power: 5,  range: 2, cd: 4, desc: 'Breach the bank under a foe: shove 2, hard.' },
  { id: 'lastgate',   name: 'Last Gate',      kind: 'gate',  power: 0,  range: 5, cd: 5, desc: 'The last gate answers from 5 tiles away.' },
];

export const ABILITY_BY_ID = Object.fromEntries(ABILITIES.map((a) => [a.id, a]));
