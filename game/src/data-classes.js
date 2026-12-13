// data-classes.js — the 24 unit classes of the sluice wards.
// shape drives the silhouette drawn on the board; every class carries
// two of the 36 abilities, its own move, range, attack and speed.

export const CLASSES = [
  { id: 'warden',    name: 'Gate Warden',   shape: 'shield', color: '#2e7fc2', hp: 34, move: 4, range: 1, atk: 9,  def: 5, spd: 6,  abilities: ['gatecall', 'gatewarden'] },
  { id: 'pikeman',   name: 'Pikeman',       shape: 'spear',  color: '#3a9e6e', hp: 30, move: 4, range: 2, atk: 9,  def: 4, spd: 7,  abilities: ['ironpike', 'bankguard'] },
  { id: 'reedarcher',name: 'Reed Archer',   shape: 'bow',    color: '#7ab648', hp: 22, move: 5, range: 4, atk: 8,  def: 2, spd: 9,  abilities: ['reedshot', 'sluiceaim'] },
  { id: 'pumpmage',  name: 'Pump Mage',     shape: 'star',   color: '#8a5fd6', hp: 20, move: 4, range: 3, atk: 10, def: 1, spd: 8,  abilities: ['pumpblast', 'deepcall'] },
  { id: 'netmender', name: 'Net Mender',    shape: 'cross',  color: '#e8a13a', hp: 24, move: 5, range: 2, atk: 5,  def: 3, spd: 8,  abilities: ['mendnet', 'netthrow'] },
  { id: 'dredger',   name: 'Dredger',       shape: 'hook',   color: '#5b7a8c', hp: 32, move: 3, range: 2, atk: 8,  def: 5, spd: 5,  abilities: ['dredge', 'chainhaul'] },
  { id: 'leveehand', name: 'Levee Hand',    shape: 'hammer', color: '#c2692e', hp: 36, move: 3, range: 1, atk: 10, def: 6, spd: 4,  abilities: ['millstone', 'sandbag'] },
  { id: 'scout',     name: 'Bank Scout',    shape: 'arrow',  color: '#d6b93a', hp: 21, move: 7, range: 3, atk: 7,  def: 2, spd: 12, abilities: ['dryfoot', 'floodmark'] },
  { id: 'heron',     name: 'Heron Duelist', shape: 'blade',  color: '#7a8a99', hp: 25, move: 6, range: 1, atk: 11, def: 3, spd: 11, abilities: ['heronstrike', 'highground'] },
  { id: 'bellkeeper',name: 'Bell Keeper',   shape: 'bell',   color: '#d64f6e', hp: 23, move: 4, range: 3, atk: 7,  def: 3, spd: 7,  abilities: ['wardbell', 'brinewash'] },
  { id: 'sluicer',   name: 'Sluice Runner', shape: 'wave',   color: '#2bb3a3', hp: 26, move: 6, range: 1, atk: 9,  def: 3, spd: 10, abilities: ['sluicecut', 'surgepush'] },
  { id: 'sandbagger',name: 'Sandbagger',    shape: 'brick',  color: '#a98a5b', hp: 38, move: 3, range: 1, atk: 8,  def: 7, spd: 4,  abilities: ['sandbag', 'levee'] },
  { id: 'tollkeeper',name: 'Toll Keeper',   shape: 'coin',   color: '#c9a227', hp: 24, move: 4, range: 4, atk: 8,  def: 3, spd: 7,  abilities: ['tollshot', 'chainhaul'] },
  { id: 'ebbwitch',  name: 'Ebb Witch',     shape: 'moon',   color: '#6e5bd6', hp: 19, move: 4, range: 3, atk: 10, def: 1, spd: 8,  abilities: ['ebbhex', 'undertow'] },
  { id: 'raftwright',name: 'Raftwright',    shape: 'raft',   color: '#8c6a3f', hp: 27, move: 5, range: 2, atk: 7,  def: 4, spd: 7,  abilities: ['raftlift', 'reedwall'] },
  { id: 'channeler', name: 'Channeler',    shape: 'fork',   color: '#3a7bd6', hp: 22, move: 4, range: 3, atk: 9,  def: 2, spd: 8,  abilities: ['channelcut', 'spillway'] },
  { id: 'fieldmedic',name: 'Field Medic',   shape: 'cross',  color: '#e86a5a', hp: 23, move: 5, range: 1, atk: 5,  def: 3, spd: 9,  abilities: ['fielddress', 'bankmend'] },
  { id: 'gatekeeper',name: 'Gate Keeper',   shape: 'key',    color: '#2e5fc2', hp: 30, move: 4, range: 1, atk: 8,  def: 5, spd: 6,  abilities: ['pumpprime', 'bankguard'] },
  { id: 'siltdiver', name: 'Silt Diver',    shape: 'drop',   color: '#4a8c7a', hp: 26, move: 6, range: 1, atk: 9,  def: 3, spd: 10, abilities: ['siltblind', 'breach'] },
  { id: 'millhand',  name: 'Mill Hand',     shape: 'wheel',  color: '#b65a3a', hp: 31, move: 4, range: 1, atk: 10, def: 4, spd: 5,  abilities: ['millstone', 'surgepush'] },
  { id: 'reedweaver',name: 'Reed Weaver',   shape: 'weave',  color: '#6e9e4a', hp: 22, move: 5, range: 3, atk: 7,  def: 3, spd: 8,  abilities: ['reedwall', 'mendnet'] },
  { id: 'deepcaller',name: 'Deep Caller',   shape: 'wave',   color: '#274b8c', hp: 21, move: 4, range: 4, atk: 10, def: 2, spd: 7,  abilities: ['deepcall', 'lastgate'] },
  { id: 'bankrider', name: 'Bank Rider',    shape: 'horse',  color: '#7a4a8c', hp: 28, move: 7, range: 1, atk: 10, def: 3, spd: 11, abilities: ['heronstrike', 'dryfoot'] },
  { id: 'lastwarden',name: 'Last Warden',   shape: 'shield', color: '#c23a3a', hp: 40, move: 4, range: 2, atk: 11, def: 6, spd: 6,  abilities: ['lastgate', 'gatewarden'] },
];

export const CLASS_BY_ID = Object.fromEntries(CLASSES.map((c) => [c.id, c]));
