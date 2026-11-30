
window.GameConfig = {
  TILE: 32,

  floorNames: ['B1', '1F', '2F', '3F'],

  dirs: [
    {x:0, y:-1, n:'up'},
    {x:1, y:0, n:'right'},
    {x:0, y:1, n:'down'},
    {x:-1, y:0, n:'left'}
  ],

  partNames: [
    '制御ユニット',
    '電源ケーブル',
    '認証キー',
    '起動モジュール'
  ],

  itemDefs: {
    food: {name:'保存食', restore:20},
    water: {name:'飲料水', restore:20},
    part0: {name:'制御ユニット'},
    part1: {name:'電源ケーブル'},
    part2: {name:'認証キー'},
    part3: {name:'起動モジュール'}
  },

  spawnPatterns: [
    {p:[5,15], e:[[7,5],[34,6],[20,25]]},
    {p:[20,15], e:[[5,6],[34,24],[6,25]]},
    {p:[8,8], e:[[30,5],[31,25],[20,15]]},
    {p:[30,15], e:[[5,24],[20,5],[34,24]]},
    {p:[20,26], e:[[6,6],[33,7],[33,25]]}
  ]
};
