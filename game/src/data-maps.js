// data-maps.js — 12 districts x 10 maps = 120 battle maps.
// Every map is a real definition: its own name, objective, size, seed,
// enemy roster and gate count; the board itself is laid out from the
// seed deterministically, so map 87 is the same map every visit.

export const DISTRICTS = [
  { name: 'Millrace District',  palette: ['#b8d97a', '#9ccb5e', '#7fb84a', '#5f9c3a'], theme: 'mill channels and green banks' },
  { name: 'Reedbed District',   palette: ['#c4dd8a', '#a8cf6e', '#8abf52', '#679e3e'], theme: 'reed beds and slow backwaters' },
  { name: 'Pumphouse District', palette: ['#d9cf8a', '#c9bd6e', '#b3a452', '#94863e'], theme: 'pumphouses and gravel yards' },
  { name: 'Lowfield District',  palette: ['#a8d97a', '#8ccb5e', '#6eb84a', '#4f9c3a'], theme: 'low fields that flood first' },
  { name: 'Stonebank District', palette: ['#c9d4c2', '#aec2a4', '#8fae86', '#6f9668'], theme: 'stone banks and stepped weirs' },
  { name: 'Heronry District',   palette: ['#b8e0c9', '#96d1ae', '#72bd90', '#4fa374'], theme: 'heron shallows and nest poles' },
  { name: 'Tollbridge District',palette: ['#d9c48a', '#c9ae6e', '#b39452', '#94763e'], theme: 'toll bridges over narrow cuts' },
  { name: 'Siltflat District',  palette: ['#e0d9a8', '#d1c98c', '#bdb272', '#a39454'], theme: 'silt flats that shift each round' },
  { name: 'Raftyard District',  palette: ['#a8c9d9', '#8ab3c9', '#6e97b3', '#4f7a99'], theme: 'raft yards and mooring posts' },
  { name: 'Weirtop District',   palette: ['#bcd9a8', '#9cc98a', '#7ab36e', '#5a9952'], theme: 'weir tops above the drop' },
  { name: 'Dredge District',    palette: ['#c2c9b8', '#a8b39c', '#8a997e', '#6c7f60'], theme: 'dredged cuts and spoil heaps' },
  { name: 'Headgate District',  palette: ['#d9b8a8', '#c99c8a', '#b37e6e', '#996052'], theme: 'the headgate itself, last of all' },
];

const PLACES = ['Ashford Cut', 'Bracken Weir', 'Coppice Bank', 'Dunmore Sluice', 'Elder Channel',
  'Fenwick Steps', 'Gravel Reach', 'Hollow Levee', 'Iron Pump', 'Juniper Cut',
  'Kestrel Bank', 'Long Acre', 'Marrow Weir', 'Nettle Steps', 'Osprey Reach',
  'Pale Channel', 'Quarry Bank', 'Rushmere Cut', 'Sallow Levee', 'Tern Steps',
  'Umber Reach', 'Vetch Bank', 'Willow Pump', 'Yarrow Cut', 'Zephyr Weir',
  'Alder Steps', 'Bramble Reach', 'Cinder Bank', 'Dace Channel', 'Egret Levee'];

const OBJECTIVES = [
  { kind: 'rout',    text: 'Rout the enemy force — defeat every foe on the map.' },
  { kind: 'seize',   text: 'Seize the ward shrine: end a turn standing on it.' },
  { kind: 'survive', text: 'Hold the bank for 6 rounds while the water rises.' },
  { kind: 'boss',    text: 'Bring down the enemy captain and their guard.' },
];

const ENEMY_POOLS = [
  ['pikeman', 'reedarcher', 'sluicer', 'scout'],
  ['warden', 'pumpmage', 'netmender', 'heron'],
  ['dredger', 'leveehand', 'bellkeeper', 'ebbwitch'],
  ['sandbagger', 'tollkeeper', 'channeler', 'siltdiver'],
  ['millhand', 'reedweaver', 'bankrider', 'gatekeeper'],
  ['deepcaller', 'raftwright', 'fieldmedic', 'lastwarden'],
];

function buildMaps() {
  const maps = [];
  for (let d = 0; d < 12; d++) {
    for (let m = 0; m < 10; m++) {
      const i = d * 10 + m;
      const objective = OBJECTIVES[(d + m) % 4];
      maps.push({
        id: i,
        district: d,
        name: PLACES[(i * 7 + d) % PLACES.length] + ' ' + (m + 1),
        objective: objective.kind,
        objectiveText: objective.text,
        cols: 12 + ((d + m) % 3),          // 12..14
        rows: 8 + ((d * 2 + m) % 3),      // 8..10
        seed: 1000 + i * 137,
        gates: 2 + (i % 2),               // 2 or 3 floodgates
        foes: 5 + Math.floor(i / 12),     // 5..14 enemies
        pool: ENEMY_POOLS[(d + m) % ENEMY_POOLS.length],
        boss: objective.kind === 'boss',
        par: 6 + (i % 5),
      });
    }
  }
  return maps;
}

export const MAPS = buildMaps();
export const PLAYER_SQUAD = ['warden', 'sluicer', 'reedarcher', 'pumpmage', 'netmender', 'heron', 'scout', 'leveehand'];
