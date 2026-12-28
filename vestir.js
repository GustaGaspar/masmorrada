// Herói pintado vestindo o que equipou: cada peça se molda ao corpo medido (medidas.js) e a figura pronta fica guardada
const Vestir = (() => {
  // cabeça de cada corpo: cabelo na linha do chapéu (esq, dir), altura dessa linha, rosto (esq, dir), queixo, base do pescoço (x em pontos, alturas em %)
  const ROSTO = {
    'barbaro-humano-m': [-36, 23, 92.5, -30, 18, 79, 80], 'barbaro-elfo-m': [-30, 20, 93, -24, 18, 81.5, 80], 'barbaro-anao-m': [-36, 36, 92.5, -34, 34, 78, 78], 'barbaro-gnomo-m': [-45, 40, 87.5, -30, 30, 72, 71],
    'barbaro-humano-f': [-38, 22, 90.5, -32, 16, 80, 78], 'barbaro-elfo-f': [-29, 22, 93, -24, 18, 82, 80], 'barbaro-anao-f': [-36, 35, 88, -34, 34, 73, 72], 'barbaro-gnomo-f': [-50, 46, 87.5, -30, 28, 73.5, 72],
    'feiticeiro-humano-m': [-28, 30, 92, -25, 27, 78, 79], 'feiticeiro-elfo-m': [-26, 26, 92.5, -22, 24, 80.5, 80], 'feiticeiro-anao-m': [-34, 36, 91.5, -34, 34, 78, 78], 'feiticeiro-gnomo-m': [-44, 45, 86.5, -30, 30, 71, 70],
    'feiticeiro-humano-f': [-30, 31, 90, -22, 26, 78.5, 77], 'feiticeiro-elfo-f': [-25, 28, 92.5, -21, 24, 80.5, 79], 'feiticeiro-anao-f': [-40, 42, 84, -34, 38, 68.5, 67], 'feiticeiro-gnomo-f': [-46, 46, 86.5, -30, 30, 71.5, 70],
    'ladino-humano-m': [-42, 34, 89.5, -26, 30, 72.5, 73], 'ladino-elfo-m': [-36, 24, 92, -24, 22, 76.5, 77], 'ladino-anao-m': [-38, 38, 90.5, -36, 36, 76, 78], 'ladino-gnomo-m': [-50, 46, 85.5, -26, 36, 69.5, 69],
    'ladino-humano-f': [-36, 34, 89.5, -28, 30, 75, 75], 'ladino-elfo-f': [-40, 22, 91.5, -26, 22, 79, 78], 'ladino-anao-f': [-44, 36, 86.5, -38, 34, 68.5, 70], 'ladino-gnomo-f': [-55, 55, 86, -26, 36, 69.5, 69],
    'clerigo-humano-m': [-40, 26, 93, -40, 28, 76, 78], 'clerigo-elfo-m': [-35, 24, 92.5, -26, 21, 79, 77], 'clerigo-anao-m': [-40, 42, 92.5, -36, 38, 78, 79], 'clerigo-gnomo-m': [-48, 46, 86.5, -27, 36, 69.5, 69],
    'clerigo-humano-f': [-38, 30, 89.5, -28, 26, 77.5, 76], 'clerigo-elfo-f': [-36, 23, 91.5, -24, 20, 79.5, 78], 'clerigo-anao-f': [-43, 37, 87, -38, 34, 71, 71], 'clerigo-gnomo-f': [-55, 50, 86, -26, 36, 71.5, 70],
    'novato-humano1-m': [-42, 44, 88, -27, 30, 72.5, 70], 'novato-humano2-m': [-38, 38, 91, -36, 38, 74, 74], 'novato-humano3-m': [-36, 36, 90, -30, 32, 74, 72.5], 'novato-humano4-m': [-38, 38, 90, -28, 32, 72, 72.5],
    'novato-humano1-f': [-54, 57, 88, -28, 30, 73, 70.5], 'novato-humano2-f': [-44, 46, 86, -36, 38, 68.5, 71.5], 'novato-humano3-f': [-44, 46, 89.5, -29, 32, 74.5, 73], 'novato-humano4-f': [-43, 44, 89, -30, 34, 74.5, 73],
    'novato-elfo-m': [-30, 30, 91.5, -24, 24, 77.5, 76], 'novato-anao-m': [-36, 38, 91.5, -34, 38, 76, 78], 'novato-gnomo-m': [-48, 50, 86, -29, 34, 69, 68], 'novato-elfo-f': [-28, 32, 91, -22, 26, 78, 76], 'novato-anao-f': [-40, 42, 86, -36, 40, 69, 71], 'novato-gnomo-f': [-50, 52, 84, -32, 38, 68, 67],
  };
  Object.assign(ROSTO, {
    'bardo-humano-m': [-44, 39, 90, -30, 28, 75, 74], 'bardo-elfo-m': [-35, 26, 92, -26, 23, 78, 77], 'bardo-anao-m': [-37, 39, 91.5, -35, 37, 78, 78], 'bardo-gnomo-m': [-52, 50, 87, -30, 34, 71, 70],
    'bardo-humano-f': [-40, 37, 90, -26, 26, 76, 75], 'bardo-elfo-f': [-38, 35, 91.5, -27, 25, 78, 77], 'bardo-anao-f': [-43, 44, 86, -36, 37, 69.5, 71], 'bardo-gnomo-f': [-54, 52, 86, -28, 30, 72, 70],
    'barbaro-orc-m': [-26, 26, 92, -25, 25, 79.5, 79], 'feiticeiro-orc-m': [-23, 25, 92.5, -22, 24, 81.5, 80], 'ladino-orc-m': [-25, 26, 92, -24, 25, 79.5, 79], 'clerigo-orc-m': [-23, 27, 93, -22, 25, 81.5, 80],
    'barbaro-orc-f': [-25, 26, 89.5, -23, 25, 75.5, 75], 'feiticeiro-orc-f': [-25, 26, 89.5, -23, 25, 75.5, 75], 'ladino-orc-f': [-25, 26, 89.5, -23, 25, 76, 75.5], 'clerigo-orc-f': [-24, 27, 89.5, -23, 26, 75.5, 75],
    'novato-orc-m': [-28, 28, 92, -28, 28, 77.5, 76], 'novato-orc-f': [-30, 30, 89.5, -26, 27, 74.5, 73], 'bardo-orc-m': [-30, 30, 92, -29, 29, 78, 78], 'bardo-orc-f': [-29, 29, 89.5, -27, 26, 74.5, 74],
  });
  // Gnomo: cabeça grande e pernas curtas
  Object.assign(ROSTO, {
    'barbaro-gnome-m': [-43, 45, 83.5, -40, 42, 58, 57], 'feiticeiro-gnome-m': [-43, 45, 83.5, -40, 42, 58, 57], 'ladino-gnome-m': [-43, 45, 83.5, -40, 42, 57, 58], 'clerigo-gnome-m': [-41, 42, 88, -42, 43, 62.5, 62], 'novato-gnome-m': [-43, 43, 88.5, -42, 42, 62, 61], 'bardo-gnome-m': [-43, 44, 88.5, -42, 42, 62, 61.5],
    'barbaro-gnome-f': [-49, 50, 83.5, -44, 46, 58, 57], 'feiticeiro-gnome-f': [-49, 50, 83.5, -44, 46, 58, 57], 'ladino-gnome-f': [-49, 50, 83.5, -44, 46, 57.5, 58], 'clerigo-gnome-f': [-49, 50, 83.5, -44, 46, 58, 57], 'novato-gnome-f': [-52, 52, 87, -44, 45, 62.5, 61], 'bardo-gnome-f': [-51, 53, 87, -44, 45, 62.5, 62],
  });
  // Draconato e Minotauro: a testa é entre os chifres
  Object.assign(ROSTO, {
    'barbaro-draconato-m': [-24, 25, 94, -23, 24, 84, 79], 'feiticeiro-draconato-m': [-24, 25, 94, -23, 24, 84, 79], 'ladino-draconato-m': [-26, 26, 94.5, -24, 24, 85, 80], 'clerigo-draconato-m': [-26, 26, 94.5, -24, 24, 85, 80], 'novato-draconato-m': [-22, 29, 94.5, -20, 27, 84, 79], 'bardo-draconato-m': [-22, 29, 94.5, -20, 27, 84, 79],
    'barbaro-draconato-f': [-24, 24, 93.5, -22, 22, 83.5, 79], 'feiticeiro-draconato-f': [-24, 24, 93.5, -22, 22, 83.5, 79], 'ladino-draconato-f': [-25, 24, 94, -22, 22, 86, 81], 'clerigo-draconato-f': [-25, 24, 94, -22, 22, 86, 81], 'novato-draconato-f': [-21, 27, 94, -18, 25, 84, 80], 'bardo-draconato-f': [-22, 27, 94, -19, 25, 84, 80],
    'barbaro-minotauro-m': [-31, 32, 90, -31, 31, 72.5, 71], 'feiticeiro-minotauro-m': [-31, 32, 90, -31, 31, 72.5, 71], 'ladino-minotauro-m': [-31, 32, 90, -31, 31, 72.5, 71], 'clerigo-minotauro-m': [-31, 32, 90, -31, 31, 72.5, 71], 'novato-minotauro-m': [-30, 30, 89, -31, 31, 70, 69], 'bardo-minotauro-m': [-30, 30, 89, -30, 31, 70, 69],
    'barbaro-minotauro-f': [-27, 29, 91, -28, 29, 75, 73], 'feiticeiro-minotauro-f': [-27, 29, 91, -28, 29, 75, 73], 'ladino-minotauro-f': [-27, 29, 91, -28, 29, 75, 73], 'clerigo-minotauro-f': [-28, 30, 91, -28, 30, 76, 74], 'novato-minotauro-f': [-25, 26, 89.5, -27, 27, 73, 71], 'bardo-minotauro-f': [-25, 26, 89.5, -27, 27, 73, 71],
  });
  // Mestiços: [cabelo esq, dir, testa, rosto esq, dir, queixo, gola, topo do crânio, cinto, barra da camisa]
  const MESTICOS = {
    'draconato_elfo-m': [-22, 24, 91, -22, 24, 75.5, 69, 94, 47.5, 36], 'draconato_elfo-f': [-21, 23, 90.5, -22, 22, 76.5, 71, 94, 51, 40], 'elfo_minotauro-m': [-28, 28, 91, -28, 28, 72, 69, 94, 46.5, 35], 'elfo_minotauro-f': [-27, 28, 91, -22, 22, 77, 71, 94, 51, 41],
    'elfo_orc-m': [-28, 28, 94.5, -21, 24, 79, 74, 99, 49, 37], 'elfo_orc-f': [-30, 31, 94, -22, 23, 81, 76, 99, 52, 41], 'anao_elfo-m': [-36, 38, 92, -28, 32, 74, 72, 99, 40.5, 29.5], 'anao_elfo-f': [-33, 35, 92.5, -29, 30, 75, 70, 99, 44.5, 32],
    'draconato_minotauro-m': [-34, 34, 88, -34, 34, 69.5, 68, 91, 41, 33], 'draconato_minotauro-f': [-32, 32, 88.5, -31, 31, 72.5, 70, 93, 45.5, 38], 'draconato_orc-m': [-35, 35, 89.5, -33, 35, 71, 69, 94, 42, 33], 'draconato_orc-f': [-31, 31, 88.5, -29, 30, 71, 69, 91, 45, 36],
    'minotauro_orc-m': [-31, 31, 88, -31, 31, 70, 68, 91, 42, 33], 'minotauro_orc-f': [-28, 31, 87, -28, 31, 69.5, 68, 91, 43.5, 34], 'anao_draconato-m': [-35, 38, 87, -36, 36, 72, 70, 91, 37.5, 28], 'anao_draconato-f': [-24, 34, 87, -22, 38, 72, 69, 92, 44, 34],
    'elfo_gnomo-m': [-42, 42, 87, -29, 30, 66, 64, 98, 41, 31], 'elfo_gnomo-f': [-41, 41, 87.5, -30, 30, 67, 65, 98, 43.5, 34.5], 'gnomo_orc-m': [-41, 41, 87, -30, 33, 65.5, 64, 98, 40.5, 31], 'gnomo_orc-f': [-40, 43, 87.5, -29, 33, 66, 65, 98, 43.5, 34.5],
    'draconato_gnomo-m': [-36, 39, 87.5, -36, 38, 65, 64.5, 97, 40.5, 31], 'draconato_gnomo-f': [-37, 40, 87.5, -37, 40, 65.5, 65, 97, 43.5, 34.5], 'gnomo_minotauro-m': [-36, 36, 87, -36, 36, 65, 64, 97, 41, 31], 'gnomo_minotauro-f': [-37, 37, 87.5, -37, 37, 65.5, 65, 97, 43.5, 34.5],
    'elfo_gnome-m': [-46, 46, 88, -37, 40, 62, 56, 99, 34, 21], 'elfo_gnome-f': [-47, 47, 88, -43, 43, 59, 56, 99, 35, 22], 'gnome_orc-m': [-43, 43, 84, -44, 43, 57, 55, 88, 31, 20], 'gnome_orc-f': [-41, 41, 84, -41, 41, 53.5, 53, 88, 32, 21],
    'draconato_gnome-m': [-45, 45, 83, -48, 48, 55, 54, 87, 31, 20], 'draconato_gnome-f': [-45, 45, 84, -48, 48, 55.5, 54, 89, 33, 22], 'gnome_minotauro-m': [-43, 45, 83.5, -43, 45, 55, 54, 88, 31, 20.5], 'gnome_minotauro-f': [-44, 45, 84, -46, 47, 55, 54, 88, 32.5, 22],
    'anao_orc-m': [-30, 38, 87.5, -30, 38, 71, 70, 92, 37, 28], 'anao_orc-f': [-46, 43, 87.5, -32, 31, 68, 67, 95, 41, 31], 'anao_minotauro-m': [-31, 39, 88, -31, 39, 70, 69, 92, 37, 28], 'anao_minotauro-f': [-30, 28, 88.5, -30, 28, 71, 69, 94, 44.5, 35],
    'anao_gnomo-m': [-43, 45, 87.5, -35, 37, 70, 65, 98, 37, 28], 'anao_gnomo-f': [-45, 47, 87.5, -39, 38, 67, 67, 98, 41, 29.5], 'anao_gnome-m': [-45, 44, 92, -41, 42, 66, 62, 99, 37, 27], 'anao_gnome-f': [-42, 41, 90.5, -35, 43, 71, 68, 99, 45.5, 36],
    'gnome_gnomo-m': [-46, 46, 87, -35, 40, 61, 57, 98, 36, 26], 'gnome_gnomo-f': [-46, 46, 87, -43, 43, 60, 58, 98, 36, 26],
  };
  // mestiços com classe: as mesmas medidas, com o cinto no fim
  const MESTICOS_CL = {
    'draconato_elfo-m': { barbaro: [-23, 23, 91, -19, 21, 78.5, 72, 95, 51], feiticeiro: [-23, 23, 91, -19, 21, 78.5, 72, 95, 52], ladino: [-23, 23, 91, -19, 21, 78.5, 72, 95, 52.5], clerigo: [-23, 23, 91, -19, 21, 78.5, 72, 95, 53], bardo: [-23, 25, 91, -19, 21, 77.4, 71, 94.5, 49] },
    'draconato_elfo-f': { barbaro: [-23, 23, 91, -19, 21, 79.8, 74, 96, 53], feiticeiro: [-23, 23, 91, -19, 21, 79.8, 74, 96, 54.6], ladino: [-23, 23, 91, -19, 21, 79.8, 74, 96, 54], clerigo: [-23, 23, 91, -19, 21, 79.8, 74, 96, 55], bardo: [-23, 25, 90.5, -19, 20, 77.4, 72, 94.5, 54] },
    'draconato_minotauro-m': { barbaro: [-32, 32, 88.5, -31, 31, 76, 71, 92.5, 45], feiticeiro: [-32, 32, 88.5, -31, 31, 76, 71, 92.5, 46], ladino: [-32, 32, 88.5, -31, 31, 76, 71, 92.5, 45.5], clerigo: [-32, 32, 88.5, -31, 31, 76, 71, 92.5, 46], bardo: [-35, 35, 88.5, -34, 34, 74, 68, 92, 43.7] },
    'draconato_minotauro-f': { barbaro: [-28, 28, 89, -28, 28, 76.7, 72.5, 93.7, 49], feiticeiro: [-28, 28, 89, -28, 28, 76.7, 72.5, 93.7, 50], ladino: [-28, 28, 89, -28, 28, 76.7, 72.5, 93.7, 49], clerigo: [-28, 28, 89, -28, 28, 76.7, 72.5, 93.7, 49], bardo: [-30, 32, 89, -30, 32, 75, 69, 93, 50] },
    'draconato_orc-m': { barbaro: [-25, 25, 90, -25, 25, 78, 75, 94, 48], feiticeiro: [-25, 25, 90, -25, 25, 78, 75, 94, 51], ladino: [-25, 25, 90, -25, 25, 78, 75, 94, 50.5], clerigo: [-25, 25, 90, -25, 25, 78, 75, 94, 52], bardo: [-31, 31, 89, -31, 31, 74, 69, 92, 44.4] },
    'draconato_orc-f': { barbaro: [-27, 27, 89, -26, 26, 77.5, 75, 94, 49.5], feiticeiro: [-27, 27, 89, -26, 26, 77.5, 75, 94, 51], ladino: [-27, 27, 89, -26, 26, 77.5, 75, 94, 51], clerigo: [-27, 27, 89, -26, 26, 77.5, 75, 94, 51], bardo: [-31, 31, 88, -29, 29, 75.8, 70, 92, 50] },
    'anao_draconato-m': { barbaro: [-32, 32, 88, -32, 32, 73, 70, 92, 43.5], feiticeiro: [-32, 32, 88, -32, 32, 73, 70, 92, 45], ladino: [-30, 30, 88, -30, 30, 71.6, 67, 91.5, 37.5], clerigo: [-30, 30, 88, -30, 30, 71.6, 67, 91.5, 38], bardo: [-32, 32, 87, -32, 32, 73, 68, 91.5, 37.7] },
    'anao_draconato-f': { barbaro: [-31, 31, 86.7, -28, 28, 72.5, 70, 91.5, 43], feiticeiro: [-31, 31, 86.7, -28, 28, 72.5, 70, 91.5, 42.5], ladino: [-31, 31, 86.7, -28, 28, 72.5, 70, 91.5, 42], clerigo: [-31, 31, 86.7, -28, 28, 72.5, 70, 91.5, 43], bardo: [-29, 29, 88, -26, 26, 72.3, 69, 91, 46] },
    'draconato_gnomo-m': { barbaro: [-33, 33, 88, -35, 35, 68, 65.5, 97, 42.5], feiticeiro: [-33, 33, 88, -35, 35, 68, 65.5, 97, 43], ladino: [-33, 33, 88, -35, 35, 68, 65.5, 97, 43], clerigo: [-33, 33, 88, -35, 35, 68, 65.5, 97, 43], bardo: [-32, 33, 87, -35, 35, 66.3, 64, 97, 43] },
    'draconato_gnomo-f': { barbaro: [-33, 33, 88, -34, 34, 67.5, 65, 97, 44.6], feiticeiro: [-33, 33, 88, -34, 34, 67.5, 65, 97, 44.5], ladino: [-33, 33, 88, -34, 34, 67.5, 65, 97, 44.5], clerigo: [-33, 33, 88, -34, 34, 67.5, 65, 97, 44.8], bardo: [-31, 33, 88, -34, 34, 66.5, 65, 97, 45] },
    'draconato_gnome-m': { barbaro: [-36, 36, 86, -37, 37, 67.5, 60, 91.6, 35.5], feiticeiro: [-36, 36, 86, -37, 37, 67.5, 60, 91.6, 37], ladino: [-36, 36, 86, -37, 37, 67.5, 60, 91.6, 36], clerigo: [-36, 36, 84.4, -40, 40, 56.5, 53, 88, 29.3], bardo: [-44, 47, 84, -47, 50, 54.6, 51, 88, 29] },
    'draconato_gnome-f': { barbaro: [-36, 36, 86, -37, 37, 64.5, 61, 92, 38], feiticeiro: [-36, 36, 86, -37, 37, 64.5, 61, 92, 39.7], ladino: [-36, 36, 86, -37, 37, 64.5, 61, 92, 39], clerigo: [-36, 36, 86, -37, 37, 64.5, 61, 92, 39], bardo: [-44, 46, 84, -47, 50, 52, 50, 87.5, 31] },
    'elfo_minotauro-m': { barbaro: [-31, 31, 90, -26, 26, 75.6, 71, 93.5, 49], feiticeiro: [-31, 31, 90, -26, 26, 75.6, 71, 93.5, 49.5], ladino: [-31, 31, 90, -26, 26, 75.6, 71, 93.5, 49], clerigo: [-31, 31, 90, -26, 26, 75.6, 71, 93.5, 49.8], bardo: [-31, 31, 90, -25, 25, 75, 70, 94, 47.7] },
    'elfo_minotauro-f': { barbaro: [-29, 29, 90, -23, 25, 77.5, 73, 93.5, 53], feiticeiro: [-29, 29, 90, -23, 25, 77.5, 73, 93.5, 53], ladino: [-29, 29, 90, -23, 25, 77.5, 73, 93.5, 53], clerigo: [-29, 29, 90, -23, 25, 77.5, 73, 93.5, 53.5], bardo: [-27, 27, 90.5, -22, 23, 76.3, 71.5, 94, 52] },
    'elfo_orc-m': { barbaro: [-26, 26, 94, -20, 22, 81.4, 77, 99, 54.2], feiticeiro: [-26, 26, 94, -20, 22, 81.4, 77, 99, 55.6], ladino: [-26, 26, 94, -20, 22, 81.4, 77, 99, 55.6], clerigo: [-26, 26, 94, -20, 22, 81.4, 77, 99, 55], bardo: [-28, 26, 94, -24, 24, 79, 75, 99, 52.5] },
    'elfo_orc-f': { barbaro: [-27, 27, 94, -20, 20, 82.5, 78, 99, 56.5], feiticeiro: [-27, 27, 94, -20, 20, 82.5, 78, 99, 57.7], ladino: [-27, 27, 94, -20, 20, 82.5, 78, 99, 58], clerigo: [-27, 27, 94, -20, 20, 82.5, 78, 99, 57.7], bardo: [-27, 27, 94, -21, 21, 80.5, 76, 99, 56] },
    'minotauro_orc-m': { barbaro: [-30, 30, 89, -28, 28, 77, 74, 92, 48], feiticeiro: [-30, 30, 89, -28, 28, 77, 74, 92, 48], ladino: [-30, 30, 89, -28, 28, 77, 74, 92, 48], clerigo: [-30, 30, 89, -28, 28, 77, 74, 92, 47.7], bardo: [-31, 31, 88.5, -30, 30, 73, 68, 92, 45] },
    'minotauro_orc-f': { barbaro: [-29, 37, 87, -27, 41, 69.8, 67, 92, 45], feiticeiro: [-29, 37, 87, -27, 41, 69.8, 67, 92, 45], ladino: [-29, 37, 87, -27, 41, 69.8, 67, 92, 44], clerigo: [-29, 37, 87, -27, 41, 69.8, 67, 92, 45], bardo: [-29, 29, 88, -27, 28, 74.4, 69, 92, 50] },
    'elfo_gnomo-m': { barbaro: [-37, 37, 88, -30, 31, 69, 66, 98, 44], feiticeiro: [-37, 37, 88, -30, 31, 69, 66, 98, 45.3], ladino: [-37, 37, 88, -30, 31, 69, 66, 98, 44], clerigo: [-37, 37, 88, -30, 31, 69, 66, 98, 44], bardo: [-39, 39, 87.5, -28, 30, 69, 65, 98, 43.5] },
    'elfo_gnomo-f': { barbaro: [-37, 38, 88, -30, 30, 69.8, 67, 98, 45.6], feiticeiro: [-37, 38, 88, -30, 30, 69.8, 67, 98, 46], ladino: [-37, 38, 88, -30, 30, 69.8, 67, 98, 45.6], clerigo: [-37, 38, 88, -30, 30, 69.8, 67, 98, 45.8], bardo: [-37, 38, 88, -28, 30, 69.3, 65.5, 98, 45.3] },
    'gnomo_orc-m': { barbaro: [-39, 39, 88, -35, 37, 67.4, 65, 98, 41.6], feiticeiro: [-39, 39, 88, -35, 37, 67.4, 65, 98, 43], ladino: [-39, 39, 88, -35, 37, 67.4, 65, 98, 42.5], clerigo: [-39, 39, 88, -35, 37, 67.4, 65, 98, 42.3], bardo: [-36, 37, 88, -30, 31, 67, 64, 98, 42.6] },
    'gnomo_orc-f': { barbaro: [-39, 39, 88, -35, 37, 68, 66, 98, 44.7], feiticeiro: [-39, 39, 88, -35, 37, 68, 66, 98, 45], ladino: [-39, 39, 88, -35, 37, 68, 66, 98, 44.5], clerigo: [-39, 39, 88, -35, 37, 68, 66, 98, 44.7], bardo: [-36, 37, 88, -30, 31, 67.4, 65, 98, 45] },
    'gnomo_minotauro-m': { barbaro: [-35, 35, 88, -34, 34, 68.6, 66, 97, 43.3], feiticeiro: [-35, 35, 88, -34, 34, 68.6, 66, 97, 43.5], ladino: [-35, 35, 88, -34, 34, 68.6, 66, 97, 43.3], clerigo: [-35, 35, 88, -34, 34, 68.6, 66, 97, 43.3], bardo: [-31, 31, 86, -33, 33, 65.8, 63, 97, 42.3] },
    'gnomo_minotauro-f': { barbaro: [-35, 35, 88, -34, 34, 68.8, 66.5, 97, 45.3], feiticeiro: [-35, 35, 88, -34, 34, 68.8, 66.5, 97, 45.3], ladino: [-35, 35, 88, -34, 34, 68.8, 66.5, 97, 45.3], clerigo: [-35, 35, 88, -34, 34, 68.8, 66.5, 97, 45.3], bardo: [-31, 31, 87.5, -31, 31, 66.5, 65, 97, 45] },
    'anao_orc-m': { barbaro: [-30, 30, 87.5, -27, 27, 77, 72, 93, 44], feiticeiro: [-30, 30, 87.5, -27, 27, 77, 72, 93, 44], ladino: [-33, 33, 88, -30, 30, 73, 68, 92, 38], clerigo: [-33, 33, 88, -30, 30, 73, 68, 92, 38.6], bardo: [-32, 35, 88, -30, 32, 72, 67, 92, 38] },
    'anao_orc-f': { barbaro: [-35, 33, 88.4, -29, 29, 72, 69.5, 94.6, 45.8], feiticeiro: [-35, 33, 88.4, -29, 29, 72, 69.5, 94.6, 46.7], ladino: [-35, 33, 88.4, -29, 29, 72, 69.5, 94.6, 46], clerigo: [-35, 33, 88.4, -29, 29, 72, 69.5, 94.6, 47], bardo: [-40, 38, 88, -36, 36, 65, 63.5, 93.7, 37] },
    'anao_minotauro-m': { barbaro: [-31, 31, 88, -28, 30, 75.6, 71, 92, 42], feiticeiro: [-31, 31, 88, -28, 30, 75.6, 71, 92, 42], ladino: [-36, 36, 87, -31, 31, 71, 67, 92, 36.3], clerigo: [-36, 36, 87, -31, 31, 71, 67, 92, 35.6], bardo: [-33, 36, 88, -31, 33, 71.4, 67, 92, 38] },
    'anao_minotauro-f': { barbaro: [-30, 30, 87.7, -27, 27, 72.6, 69, 93, 42], feiticeiro: [-30, 30, 87.7, -27, 27, 72.6, 69, 93, 42.6], ladino: [-30, 30, 87.7, -27, 27, 72.6, 69, 93, 42.6], clerigo: [-30, 30, 87.7, -27, 27, 72.6, 69, 93, 43], bardo: [-30, 32, 88, -30, 32, 67, 63.5, 93.5, 37.2] },
    'anao_gnomo-m': { barbaro: [-39, 39, 89.5, -31, 31, 74.4, 67, 98, 44.2], feiticeiro: [-39, 39, 89.5, -31, 31, 74.4, 67, 98, 45.3], ladino: [-39, 39, 89.5, -31, 31, 74.4, 67, 98, 43.3], clerigo: [-39, 39, 89.5, -31, 31, 74.4, 67, 98, 45], bardo: [-47, 47, 88, -34, 36, 69, 64, 98, 38] },
    'anao_gnomo-f': { barbaro: [-43, 43, 88, -35, 35, 68, 66, 98, 41], feiticeiro: [-43, 43, 88, -35, 35, 68, 66, 98, 42.6], ladino: [-43, 43, 88, -35, 35, 68, 66, 98, 41], clerigo: [-43, 43, 88, -35, 35, 68, 66, 98, 42], bardo: [-52, 53, 88, -37, 40, 67.4, 64.5, 98, 37] },
    'anao_gnome-m': { barbaro: [-44, 44, 92, -33, 33, 71, 62, 98, 38], feiticeiro: [-44, 44, 92, -33, 33, 71, 62, 98, 40], ladino: [-41, 43, 91.4, -33, 36, 69.3, 62, 97, 38.4], clerigo: [-41, 43, 91.4, -33, 36, 69.3, 62, 97, 38.6], bardo: [-47, 49, 92, -35, 36, 69, 58, 99, 35] },
    'anao_gnome-f': { barbaro: [-48, 48, 91, -42, 46, 69.8, 66.5, 98.5, 39.5], feiticeiro: [-48, 48, 91, -42, 46, 69.8, 66.5, 98.5, 40.7], ladino: [-48, 48, 91, -42, 46, 69.8, 66.5, 98.5, 39.8], clerigo: [-48, 48, 91, -42, 46, 69.8, 66.5, 98.5, 39.8], bardo: [-52, 52, 91, -48, 51, 67, 63, 99, 36.5] },
    'elfo_gnome-m': { barbaro: [-40, 40, 92, -33, 33, 66, 60, 99, 35.6], feiticeiro: [-40, 40, 92, -33, 33, 66, 60, 99, 37], ladino: [-44, 43, 91.4, -33, 31, 64.6, 58, 99, 31.6], clerigo: [-44, 43, 91.4, -33, 31, 64.6, 58, 99, 30.5], bardo: [-49, 49, 90, -42, 46, 63, 57, 99, 31] },
    'elfo_gnome-f': { barbaro: [-44, 44, 90, -38, 40, 65, 62, 99, 35.8], feiticeiro: [-44, 44, 90, -38, 40, 65, 62, 99, 38], ladino: [-44, 44, 90, -38, 40, 65, 62, 99, 36], clerigo: [-44, 44, 90, -38, 40, 65, 62, 99, 38], bardo: [-51, 51, 90, -44, 47, 56.5, 55, 99, 33.3] },
    'gnome_orc-m': { barbaro: [-37, 37, 84, -39, 39, 59, 55.5, 87, 31.4], ladino: [-37, 37, 84, -39, 39, 59, 55.5, 87, 33], clerigo: [-48, 46, 84.4, -44, 44, 56.5, 52, 89, 28.6], feiticeiro: [-45, 44, 83, -42, 41, 58, 53, 86.5, 36], bardo: [-46, 44, 84, -46, 44, 56, 53, 86, 28.8] },
    'gnome_orc-f': { barbaro: [-42, 42, 83.7, -40, 40, 55.8, 54, 86.5, 31.6], ladino: [-42, 42, 83.7, -40, 40, 55.8, 54, 86.5, 31.8], clerigo: [-42, 42, 83.7, -40, 40, 55.8, 54, 86.5, 32], feiticeiro: [-45, 48, 83, -41, 42, 55.3, 53, 89, 35.3], bardo: [-50, 48, 83, -48, 49, 52, 50, 89.5, 32] },
    'gnome_minotauro-m': { barbaro: [-39, 39, 85.3, -38, 38, 64, 58, 88.8, 35], feiticeiro: [-39, 39, 85.3, -38, 38, 64, 58, 88.8, 36], ladino: [-39, 39, 85.3, -38, 38, 64, 58, 88.8, 35.3], clerigo: [-44, 44, 84, -44, 44, 55, 52, 88, 28.6], bardo: [-48, 50, 85, -51, 51, 58, 52, 88, 29] },
    'gnome_minotauro-f': { barbaro: [-38, 38, 85.3, -38, 38, 60.5, 57.5, 89, 36.5], feiticeiro: [-38, 38, 85.3, -38, 38, 60.5, 57.5, 89, 38.8], ladino: [-38, 38, 85.3, -38, 38, 60.5, 57.5, 89, 37.4], clerigo: [-38, 38, 85.3, -38, 38, 60.5, 57.5, 89, 38.4], bardo: [-49, 50, 84, -52, 52, 54, 50, 88, 31.4] },
    'gnome_gnomo-m': { barbaro: [-44, 44, 86.5, -33, 36, 65, 59, 98, 39.8], feiticeiro: [-44, 44, 86.5, -33, 36, 65, 59, 98, 41], ladino: [-50, 50, 86.7, -41, 41, 62, 52, 98, 32.3], clerigo: [-50, 50, 86.7, -41, 41, 62, 52, 98, 31.2], bardo: [-43, 47, 86.5, -37, 48, 60.5, 55, 98, 35.6] },
    'gnome_gnomo-f': { barbaro: [-44, 44, 84.5, -40, 40, 62.8, 60.5, 98, 39.5], feiticeiro: [-44, 44, 84.5, -40, 40, 62.8, 60.5, 98, 40.5], ladino: [-44, 44, 84.5, -40, 40, 62.8, 60.5, 98, 39], clerigo: [-44, 44, 84.5, -40, 40, 62.8, 60.5, 98, 40], bardo: [-43, 48, 87, -39, 50, 62.8, 59, 98, 35.3] },
    'anao_elfo-m': { barbaro: [-37, 34, 92, -27, 29, 76.7, 71, 99, 45], feiticeiro: [-37, 34, 92, -27, 29, 76.7, 71, 99, 45], ladino: [-37, 34, 92, -27, 29, 76.7, 71, 99, 44], clerigo: [-37, 34, 92, -27, 29, 76.7, 71, 99, 45], bardo: [-31, 33, 92, -26, 28, 74.5, 70, 99, 45.3] },
    'anao_elfo-f': { barbaro: [-38, 40, 91.4, -33, 33, 74.4, 70, 99, 45], feiticeiro: [-38, 40, 91.4, -33, 33, 74.4, 70, 99, 45.3], ladino: [-38, 40, 91.4, -33, 33, 74.4, 70, 99, 45.3], clerigo: [-38, 40, 91.4, -33, 33, 74.4, 70, 99, 45], bardo: [-33, 33, 92, -28, 28, 75.8, 71, 99, 49.3] },
  };
  for (const k in MESTICOS) { ROSTO['novato-' + k] = MESTICOS[k]; for (const c in MESTICOS_CL[k]) ROSTO[c + '-' + k] = MESTICOS_CL[k][c]; }
  // barbas dos mestiços: [meia largura, altura] de cima para baixo
  const BARBAO = [[46, 76], [47, 66], [42, 56], [33, 48], [15, 45], [16, 39], [0, 36.5]];
  const BARBA_MIX = { 'anao_elfo': [[46, 76], [46, 70], [42, 65], [35, 57], [15, 50], [0, 47.5]], 'anao_draconato': [[50, 76], [49, 65], [46, 55], [42, 48], [15, 45], [0, 40]], 'anao_orc': BARBAO, 'anao_minotauro': BARBAO, 'anao_gnomo': [[36, 76], [35, 67], [20, 63], [0, 61]], 'anao_gnome': [[49, 76], [50, 65], [45, 55], [33, 50], [12, 45], [0, 42]],
    'elfo_gnome': [[27, 70], [28, 60], [22, 50], [17, 40], [8, 30], [0, 22]], 'gnome_orc': [[47, 65], [46, 55], [40, 48], [15, 44], [0, 40.5]], 'draconato_gnome': [[52, 60], [48, 50], [25, 45], [13, 43], [14, 38], [0, 34.5]], 'gnome_minotauro': [[45, 63], [43, 55], [22, 47], [11, 44], [11, 40], [0, 36]], 'gnome_gnomo': [[44, 72], [40, 62], [22, 57], [0, 55]] };
  // de baixo para cima, quando o Jeitinho junta dois do mesmo lugar
  const CAMADA = ['Vestido de Gala Blindado', 'Túnica Sagrada', 'Cota de Tampinhas', 'Moletom do Herói', 'Armadura de Papelão', 'Armadura Brilhante', 'Colete de Couro Velho', 'Avental de Cozinheiro', 'Meia na Cabeça', 'Peruca Mágica', 'Bandana do Valentão', 'Capacete de Panela', 'Elmo de Chifre', 'Coroa de Papelão', 'Tiara de Princesa', 'Gorro de Jardim', 'Chapéu de Sofrência', 'Chapéu Pontudo', 'Auréola de Arame'];
  // altura do cinto, para a barra das roupas curtas
  const CINTO = { barbaro: [52, 54, 45, 46, 54, 57, 47, 48], feiticeiro: [51, 54, 44, 46, 54, 57, 43, 46], ladino: [47, 52, 41, 43, 53, 55, 43, 46], clerigo: [44, 53, 45, 45, 53, 57, 45, 47], novato: [44, 52, 42, 43, 50, 56, 45, 44], bardo: [48, 54, 43, 45, 53, 56, 45, 46] };
  const CINTO_ORC = { barbaro: [50, 50], feiticeiro: [51, 52], ladino: [51, 51], clerigo: [51, 52], novato: [47, 49], bardo: [48, 50] };
  const CINTO_GNOME = { barbaro: [33, 36], feiticeiro: [35, 36], ladino: [35, 36], clerigo: [36, 36], novato: [37, 40], bardo: [40, 38] };
  const CINTO_NOVO = { gnome: CINTO_GNOME, orc: CINTO_ORC,
    draconato: { barbaro: [54, 57], feiticeiro: [55, 58], ladino: [56, 59], clerigo: [55, 58], novato: [54, 56], bardo: [55, 57] },
    minotauro: { barbaro: [46, 49], feiticeiro: [46, 49], ladino: [46, 49], clerigo: [47, 50], novato: [45, 48], bardo: [44, 48] } };
  const BARBA_GNOME = { barbaro: [[45, 72], [46, 63], [38, 56], [22, 51], [0, 48.5]], novato: [[52, 78], [51, 66], [42, 58], [24, 53], [0, 50]], bardo: [[51, 76], [50, 66], [38, 61], [18, 58.5], [0, 57.5]] };
  BARBA_GNOME.feiticeiro = BARBA_GNOME.barbaro;
  const BARBA = [[40, 84], [46, 76], [43, 69.5], [29, 65], [10, 62.5], [5, 56]];
  // chapéus: aba (esq, dir), linha que encosta na testa, folga, giro, sobe (parte do espaço até o topo), fechado, buraco onde entra a cabeça
  const CABECA = {
    'Capacete de Panela': { a: .015, b: .63, y: .66, k: 1.2, g: -8, fecha: 1, furo: [[0, .72], [.03, .69], [.1, .645], [.25, .635], [.42, .675], [.56, .755], [.605, .82], [.63, .9], [.56, 1], [0, 1]] },
    'Bandana do Valentão': { a: .03, b: .76, y: .42, k: 1.12, g: 0, fecha: 1 },
    'Coroa de Papelão': { a: .045, b: .88, y: .77, k: .98, g: -4, sobe: .34, furo: [[.05, .8], [.12, .755], [.3, .755], [.5, .775], [.7, .83], [.86, .915], [.86, 1], [.04, 1]] },
    'Chapéu Pontudo': { a: .27, b: .73, y: .86, k: 1.05, max: 1.5, g: -2, fecha: 1, furo: [[.24, .875], [.35, .855], [.5, .85], [.65, .865], [.76, .89], [.76, 1], [.24, 1]] },
    'Elmo de Chifre': { a: .175, b: .795, y: .88, k: 1.12, g: 0, fecha: 1 },
    'Gorro de Jardim': { a: .2, b: .785, y: .79, k: 1.1, g: 0, fecha: 1, furo: [[.07, .92], [.13, .86], [.2, .83], [.25, .81], [.37, .78], [.49, .772], [.62, .78], [.74, .81], [.8, .83], [.87, .86], [.93, .92], [.93, 1.01], [.07, 1.01]] },
    'Chapéu de Sofrência': { a: .21, b: .73, y: .87, k: 1.16, g: 0, fecha: 1 },
    'Tiara de Princesa': { a: .03, b: .96, y: .76, k: 1, g: 0, sobe: .3 },
  };
  // roupas: linhas [altura na peça, lado esq, lado dir] em gola, axila, cintura e barra; furo = parte de dentro, que fica atrás do corpo
  const TRONCO = {
    'Armadura de Papelão': { l: [[.07, .215, .785], [.36, .225, .775], [.72, .23, .78], [.97, .225, .785]], furo: [[.38, -.01], [.62, -.01], [.61, .125], [.4, .125]] },
    'Cota de Tampinhas': { l: [[.07, .22, .78], [.48, .215, .785], [.72, .215, .785], [.96, .215, .785]] },
    'Armadura Brilhante': { l: [[.08, .2, .8], [.5, .205, .795], [.74, .245, .755], [.95, .21, .79]], sobe: 3 },
    'Moletom do Herói': { l: [[.16, .2, .8], [.36, .19, .81], [.7, .19, .82], [.97, .18, .82]], furo: [[.29, .1], [.29, -.01], [.71, -.01], [.71, .1], [.7, .145], [.62, .19], [.515, .255], [.4, .19], [.3, .145]] },
    'Vestido de Gala Blindado': { l: [[.05, .35, .65], [.2, .34, .67], [.32, .36, .64], [.96, .01, .99]], longo: 5, saia: 2.2, furo: [[.41, -.01], [.59, -.01], [.59, .085], [.5, .105], [.41, .085]] },
    'Túnica Sagrada': { l: [[.085, .22, .78], [.26, .23, .77], [.44, .24, .77], [.97, .08, .92]], longo: 14, saia: 1.45, furo: [[.38, -.01], [.62, -.01], [.62, .055], [.52, .1], [.5, .115], [.47, .1], [.38, .055]] },
    'Colete de Couro Velho': { l: [[.1, .06, .94], [.42, .09, .93], [.62, .1, .92], [.95, .05, .95]], furo: [[.3, -.01], [.7, -.01], [.69, .09], [.6, .16], [.57, .26], [.52, .3], [.49, .24], [.42, .15], [.32, .09]] },
  };
  // reto = a altura da peça não estica: cada linha cai na proporção certa entre a gola e a barra
  Object.assign(TRONCO, {
    'Avental de Cozinheiro': { l: [[.05, .13, .84], [.3, .13, .84], [.55, .06, .94], [.97, .03, .97]], longo: 20, reto: 1 },
    'Ombreira de Pneu': { l: [[.16, .09, .74], [.5, .09, .76], [.6, .01, .9], [.98, .03, .88]], reto: 1, furo: [[.19, .66], [.22, .6], [.45, .575], [.7, .6], [.73, .66], [.62, .715], [.45, .73], [.28, .715]] },
  });
  const CAPA = [[.5, .05], [.36, .11], [.32, .19], [.38, .235], [.44, .28], [.45, .45], [.42, 1.02], [.58, 1.02], [.55, .45], [.56, .28], [.62, .235], [.68, .19], [.64, .11]];
  // partes que ficam na frente: ombros e cordão do manto; POCHETE é a volta de trás da tira, que sai
  const MANTO = [[[.33, -.01], [.4, .02], [.43, .11], [.42, .125], [.36, .18], [.27, .225], [.14, .265], [.1, .26], [.18, .1]], [[.82, .1], [.9, .26], [.86, .265], [.73, .225], [.64, .18], [.58, .125], [.57, .11], [.6, .02], [.67, -.01]], [[.37, .08], [.63, .08], [.63, .14], [.57, .2], [.57, .42], [.45, .42], [.43, .2], [.37, .14]]];
  const POCHETE = [[-.01, -.01], [1.01, -.01], [.985, .235], [.865, .3], [.78, .3], [.62, .265], [.5, .255], [.38, .27], [.25, .295], [.135, .3], [.015, .235]];
  const PERUCA = [[.3, .42], [.5, .425], [.69, .42], [.7, .55], [.69, .68], [.66, .8], [.68, 1.01], [.32, 1.01], [.34, .8], [.3, .68], [.29, .55]];
  // calçados: linhas do pé esquerdo (o direito é espelhado), altura do cano e por onde a perna entra
  const PES = {
    'Botas de Pisar Forte': { l: [[.06, .18, .48], [.5, .22, .48], [.74, .02, .48], [.97, .01, .48]], alt: 1.45, folga: 5, furo: [[.19, .1], [.19, -.01], [.475, -.01], [.47, .09], [.34, .13]] },
    'Pantufa de Dragão': { l: [[.12, .16, .46], [.45, .02, .48], [.97, .03, .46]], alt: 1.12, folga: 6, cano: 9, furo: [[.19, .33], [.18, .2], [.2, -.01], [.42, -.01], [.43, .2], [.42, .32], [.31, .35]] },
    'Galochas de Jardineiro': { l: [[.05, .165, .465], [.5, .19, .455], [.75, .03, .455], [.97, .01, .45]], alt: 1.45, folga: 5, furo: [[.17, .09], [.17, -.01], [.47, -.01], [.46, .08], [.32, .12]] },
    'Sapatilha de Folha': { l: [[.05, .2, .46], [.4, .1, .47], [.7, .01, .46], [.97, .05, .38]], alt: .8, folga: 4, cano: 3, furo: [[.17, .42], [.2, .15], [.3, .03], [.42, .05], [.43, .25], [.39, .42], [.28, .46]] },
    'Botas de Mola': { l: [[.06, .16, .46], [.4, .2, .46], [.6, .01, .465], [.73, .01, .465]], alt: 1.3, folga: 5, mola: 1, furo: [[.17, .11], [.17, -.01], [.46, -.01], [.455, .1], [.32, .14]] },
  };
  // itens de mão: altura, onde a mão pega (x, y na peça), jeito de segurar, giro extra, engrossa
  // cabo = ponta para baixo e para fora; vara = em pé; asa = em pé, pendurado pela alça; braco = preso no antebraço
  const ARMAS = {
    'Espada de Isopor': [195, .5, .87, 'cabo'], 'Frigideira de Combate': [175, .5, .8, 'cabo'], 'Escudo de Tampa de Lixo': [155, .425, .5, 'braco'], 'Varinha Rachada': [180, .56, .8, 'cabo'], 'Adaga Sorrateira': [165, .53, .8, 'cabo'], 'Martelo de Forja': [180, .5, .78, 'cabo'],
    'Estilingue de Bolso': [125, .48, .8, 'cabo'], 'Vela Abençoada': [135, .9, .72, 'asa'], 'Bengala do Cavalheiro': [0, .5, .3, 'vara', 3, 1.25], 'Rolo de Macarrão': [180, .5, .91, 'cabo'], 'Guarda-Chuva Pontudo': [200, .53, .83, 'cabo'], 'Bumerangue': [130, .72, .82, 'cabo', -24],
    'Arco de Folhas': [290, .47, .5, 'vara'], 'Machado Enorme': [345, .5, .64, 'cabo'], 'Lança Comprida': [385, .15, .58, 'vara', 3], 'Taco de Golfe': [0, .8, .9, 'taco', 0, 1.7], 'Cajado de Vassoura': [345, .52, .6, 'vara', 4], 'Marreta de Obra': [330, .5, .66, 'cabo'],
    'Tacape de Osso': [215, .48, .84, 'cabo'], 'Regador de Combate': [150, .6, .05, 'asa'], 'Violão Desafinado': [265, .5, .27, 'vara'], 'Unhas de Gel': [0, .5, .5, 'unha'],
  };
  // mãos pintadas: escala pela largura da mão, pulso (x, y), por onde passa o cabo (x, y), ângulo do cabo, parte que fica na frente e dedo do anel (x, y, giro)
  // duas mãos, atravessadas na frente: [tamanho, onde começa e acaba o cabo que estica, sobra do cabo depois da 2ª mão, grossura, lado que fica para baixo]
  const DUAS = {
    'Machado Enorme': [345, .335, .94, 16, 1, 1], 'Marreta de Obra': [330, .18, .97, 20, 1, 1], 'Lança Comprida': [385, .28, .97, 52, 1, -1], 'Cajado de Vassoura': [345, .4, .97, 26, 1, 1], 'Taco de Golfe': [330, .22, .74, -38, 1.5, 1],
  };
  const PEGADA = {
    vara: { larg: 295, pulso: [115, 118], cabo: [161, 300], ang: 0, frente: [[-12, 156], [140, 155], [185, 159], [230, 165], [234, 100], [240, 85], [337, 80], [337, 462], [-12, 462]], dedo: [150, 341, -90] },
    cabo: { larg: 330, pulso: [128, 118], cabo: [210, 255], ang: 35.4, frente: [[-12, 90], [185, 80], [262, 80], [283, 130], [314, 153], [345, 186], [417, 186], [417, 422], [-12, 422]], dedo: [192, 285, -52] },
    unha: { larg: 200, pulso: [175, 44], dedo: [158, 330, 0] },
    barra: { larg: 330, pulso: [138, 118], cabo: [150, 392], dedo: [113, 392, 0] },
    solta: { larg: 330, pulso: [138, 118], dedo: [94, 384, 3] },
  };
  const GRANDES = { 'Escada Dobrável': 185, 'Pônei de Guerra': 175, 'Canhão de Confete': 140, 'Carrinho de Mão Blindado': 125,
    'Jegue Turbinado': 190, 'Búfalo de Marajó': 190, 'Boi de Parintins': 195, 'Buggy das Dunas': 165, 'Ema de Brasília': 230, 'Vaqueiro do Sertão': 300, 'Motoboy Paulista': 290, 'Vó Mineira': 220, 'Segurança de Trio Elétrico': 340, 'Estagiário sem Bolsa': 290 };
  const V = '.webp?v=' + PECAS.V, base = (n, r) => PintUI.BASE + (r ? 'img/herois/' + n + '-r' : 'img/herois-g/' + n) + V;
  const E = window.LEVE ? 1.5 : 2; // a figura é montada no dobro do tamanho para ficar nítida em tela grande
  const imgs = new Map(), prontos = new Map(), fazendo = new Map(), ultimo = new Map();
  const img = u => { if (!imgs.has(u)) imgs.set(u, new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; })); return imgs.get(u); };
  const peca = n => { const p = PECAS.pecas[n]; return p ? img(PintUI.BASE + 'img/vestir-g/' + p[0] + V) : Promise.resolve(null); }, figMao = n => img(PintUI.BASE + 'img/vestir-g/' + n + V);
  // mão tingida na cor da pele do herói
  const tingidas = new Map();
  async function maoDe(tipo, cor) {
    const k = tipo + cor; if (tingidas.has(k)) return tingidas.get(k);
    const unha = tipo === 'unha', im = unha ? await peca('Unhas de Gel') : await figMao('mao-' + tipo), [t, y] = tela(im.width, im.height), [c, x] = tela(im.width + 24, im.height + (unha ? 100 : 24));
    if (unha) { // só a pele muda de cor: esmalte e brilho ficam
      y.drawImage(im, 0, 0); const I = y.getImageData(0, 0, t.width, t.height), D = I.data, q = [235, 192, 145].map((v, j) => parseInt(cor.slice(1 + j * 2, 3 + j * 2), 16) * 1.08 / v);
      for (let o = 0; o < D.length; o += 4) if (D[o] > D[o + 1] * 1.06) for (let j = 0; j < 3; j++) D[o + j] *= q[j]; y.putImageData(I, 0, 0);
      // unhas mais compridas: estica cada uma [x, y, largura, altura] para baixo
      const U = [[4, 368, 38, 72], [68, 432, 44, 74], [136, 454, 42, 82], [222, 432, 42, 76], [332, 292, 46, 88]]; x.drawImage(t, 12, 12); U.forEach(([a, v, l, z]) => { x.clearRect(a + 12, v + 12, l, z); x.drawImage(t, a, v, l, z, a + 12, v + 12, l, z * 1.75); }); tingidas.set(k, c); return c;
    }
    y.fillStyle = cor; y.fillRect(0, 0, t.width, t.height); y.globalCompositeOperation = 'multiply'; y.drawImage(im, 0, 0); y.globalCompositeOperation = 'destination-in'; y.drawImage(im, 0, 0);
    // contorno preto grosso, como o dos corpos
    for (let i = 0; i < 20; i++) x.drawImage(im, 12 + Math.cos(i * Math.PI / 10) * 9, 12 + Math.sin(i * Math.PI / 10) * 9);
    x.globalCompositeOperation = 'source-in'; x.fillStyle = '#0c0808'; x.fillRect(0, 0, c.width, c.height); x.globalCompositeOperation = 'source-over'; x.drawImage(t, 12, 12); tingidas.set(k, c); return c;
  }
  const chave = p => [figNome(p), ...(p.equip || []).map(k => k.nome + (k.jeitinho ? '!' : '')), p.galinha ? 'galinha' : ''].join('|');
  const tela = (w, h, e = 1) => { const c = document.createElement('canvas'); c.width = w * e; c.height = h * e; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.scale(e, e); return [c, x]; };
  // frente da peça: sem a parte de dentro (que é desenhada atrás do corpo)
  const frentes = new Map();
  function frente(n, im, furo) {
    if (!furo) return im; if (frentes.has(n)) return frentes.get(n);
    const [c, x] = tela(im.width, im.height); x.drawImage(im, 0, 0); x.globalCompositeOperation = 'destination-out'; x.beginPath(); furo.forEach(([a, b], i) => x[i ? 'lineTo' : 'moveTo'](a * im.width, b * im.height)); x.closePath(); x.fill();
    frentes.set(n, c); return c;
  }
  // estica a peça linha por linha: cada linha [altura na peça, esq, dir, y, x esq, x dir] encaixa numa altura do corpo
  function moldar(x, im, L) {
    const W = im.width, H = im.height, n = L.length, k0 = (L[1][3] - L[0][3]) / (L[1][0] - L[0][0]), k1 = (L[n - 1][3] - L[n - 2][3]) / (L[n - 1][0] - L[n - 2][0]);
    const ini = Math.floor(L[0][3] - L[0][0] * k0), fim = Math.ceil(L[n - 1][3] + (1 - L[n - 1][0]) * k1);
    for (let y = ini; y < fim; y += 1 / E) {
      let i = 0; while (i < n - 2 && y > L[i + 1][3]) i++;
      const a = L[i], b = L[i + 1], t = (y - a[3]) / (b[3] - a[3]), u = Math.max(0, Math.min(1, t)), v = a[0] + (b[0] - a[0]) * t, m = j => a[j] + (b[j] - a[j]) * u, passo = (b[0] - a[0]) / (b[3] - a[3]) * H / E, sy = v * H;
      if (sy < 0 || sy + .5 > H) continue; const e = (m(5) - m(4)) / (m(2) - m(1));
      x.drawImage(im, 0, sy, W, Math.min(Math.max(1, passo), H - sy), m(4) - m(1) * e, y, e, 1.02 / E);
    }
  }

  // recorta a barba pela cor, a partir do queixo: a roupa pintada em volta fica de fora
  const TRANCA = ['anao_elfo', 'anao_gnome', 'draconato_gnome', 'gnome_minotauro']; // mulheres de trança na frente da roupa
  const COR_BARBA = { anao: (r, g, z) => r > 120 && r > g * 1.22 && g > z * 1.25 && g > r * .3, elfo: (r, g, z) => r > 110 && g > r * .58 && g > z * 1.45, gnome: (r, g, z) => r + g + z > 400 && Math.max(r, g, z) - Math.min(r, g, z) < Math.max(r, g, z) * .17 };
  function soBarba(corpo, cl, raca, sx, duo, [, , , rosE, rosD, queixo], X, Y) {
    const w = corpo.width, m = (rosE + rosD) / 2, meia = (rosD - rosE) * .8, x0 = Math.round(X(m - meia) * E), x1 = Math.round(X(m + meia) * E), y0 = Math.round(Y(queixo + 7) * E), y1 = Math.round(Y(queixo - 50) * E), W = x1 - x0, A = y1 - y0;
    const [c, x] = tela(corpo.width, corpo.height), I = corpo.getContext('2d').getImageData(x0, y0, W, A), D = I.data, tons = raca === 'anao_elfo' ? ['elfo'] : raca === 'anao_gnome' ? ['anao', 'gnome'] : [/anao/.test(raca) ? 'anao' : 'gnome'], pelo = new Uint8Array(W * A), pil = [];
    const ouro = cl === 'clerigo' || cl === 'bardo'; // o dourado da roupa não é barba ruiva
    const aco = duo && sx === 'm' && /gnome/.test(raca), fundo = { gnome: 7, gnome_gnomo: 6, draconato_gnome: 8, gnome_orc: 8.5, gnome_minotauro: 9, elfo_gnome: 10.5 }[raca] || 11.5, lim = (Y(queixo - fundo) - Y(queixo + 7)) * E, larB = (rosD - rosE) * (raca === 'anao_gnome' ? .7 : .58) * E; // a barba branca não passa para a armadura prateada
    const loiro = duo && sx === 'm' && raca === 'anao_elfo', l2 = (Y(queixo - 9) - Y(queixo + 7)) * E; // nem a loira para o dourado da túnica
    const cor = q => { if (loiro && ((q / W | 0) > lim * 26.5 / (7 + fundo) || Math.abs(q % W - W / 2) > (rosD - rosE) * ((q / W | 0) > l2 ? .3 : .56) * E)) return false; if (aco && ((q / W | 0) > lim * (1 - .3 * ((q % W - W / 2) / larB) ** 2) || Math.abs(q % W - W / 2) > larB)) return false; if (sx === 'f' && Math.abs(q % W - W / 2) < W * .17) return false; const r = D[q * 4], g = D[q * 4 + 1], z = D[q * 4 + 2]; return D[q * 4 + 3] > 150 && (tons.some(t => COR_BARBA[t](r, g, z) && !(t === 'anao' && ouro && (r < g * 1.5 || (cl === 'bardo' && g < r * .36)))) || (raca === 'anao_gnome' && cl === 'bardo' && sx === 'm' && r > 215 && g > 140 && z > 60)); };
    for (let q = 0; q < W * A; q++) { const u = q % W, v = q / W | 0; if ((sx === 'f' || Math.abs(u - W / 2) < W * .2) && v < h100(12) && cor(q)) { pelo[q] = 1; pil.push(q); } }
    // passa por cima dos riscos finos entre os fios
    while (pil.length) { const q = pil.pop(), u = q % W; for (const [i, j] of [[2, 0], [-2, 0], [0, 2], [0, -2], [5, 0], [-5, 0], [0, 5], [0, -5], [0, 11], [0, 18]]) { const t = q + j * W + i; if (u + i < 0 || u + i >= W || t < 0 || t >= W * A || pelo[t] || !cor(t) || (j > 5 && !COR_BARBA.gnome(D[t * 4], D[t * 4 + 1], D[t * 4 + 2]))) continue; pelo[t] = 1; pil.push(t); } }
    const r = 2.5 * E | 0, fica = new Uint8Array(W * A); for (let q = 0; q < W * A; q++) if (pelo[q]) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const t = q + j * W + i; if (i * i + j * j <= r * r && t >= 0 && t < W * A) fica[t] = 1; }
    // buraco cercado de pelo também é barba
    const fora = new Uint8Array(W * A), fila = []; for (let q = 0; q < W * A; q++) { const u = q % W, v = q / W | 0; if ((!u || u === W - 1 || !v || v === A - 1) && !fica[q]) { fora[q] = 1; fila.push(q); } }
    while (fila.length) { const q = fila.pop(), u = q % W; for (const t of [u ? q - 1 : -1, u < W - 1 ? q + 1 : -1, q - W, q + W]) if (t >= 0 && t < W * A && !fica[t] && !fora[t]) { fora[t] = 1; fila.push(t); } }
    if (sx === 'm') for (let q = 0; q < W * A; q++) if (!fora[q]) fica[q] = 1;
    for (let q = 0; q < W * A; q++) if (!fica[q]) D[q * 4 + 3] = 0; x.putImageData(I, x0, y0); return c;
    function h100(v) { return Math.round((Y(0) - Y(v)) * E); }
  }
  async function montar(p) {
    const nome = figNome(p), M = PECAS.corpos[nome], md = MEDIDAS[nome], h = M.h, [cl0, rc, sx] = nome.split('-'), duo = cl0.includes('x'), cl = duo ? 'bardo' : cl0, raca = rc.startsWith('humano') ? 'humano' : rc, R = duo ? M.r : ROSTO[nome], [cabE, cabD, testa, rosE, rosD, queixo, gola, topoC = raca === 'minotauro' ? 96 : 99] = R;
    const tr = raca.split('_'), mix = duo || (tr.length > 1 && MESTICOS[rc + '-' + sx]), boi = tr.includes('minotauro'), dra = tr.includes('draconato'), chifre = boi || dra, baixo = tr.includes('gnome') ? 24 : 34;
    // duas armaduras ou dois calçados: só o mais forte aparece
    const forte = s => (p.equip || []).filter(k => k.slot === s && PECAS.pecas[k.nome]).sort((a, b) => (b.bonus || 0) - (a.bonus || 0) || (b.fuga || 0) - (a.fuga || 0) || !!a.jeitinho - !!b.jeitinho)[0], topo = { pes: forte('pes'), armadura: forte('armadura') };
    const eq = (p.equip || []).filter(k => !topo[k.slot] || topo[k.slot] === k), corpo0 = await img(base(nome)), P = {}; await Promise.all([...eq.map(k => k.nome), ...(p.galinha ? ['Galinha'] : [])].map(async n => { P[n] = await peca(n).catch(() => null); }));
    // tela com sobra em volta; no fim tudo é encaixado no quadro
    const S = 130, LT = PECAS.L + S * 2, AT = PECAS.A + S, cx = LT / 2, chao = PECAS.CHAO + S, tam = Math.pow(h / 330, .6);
    const tem = n => eq.some(k => k.nome === n) && P[n], de = s => eq.filter(k => k.slot === s && P[k.nome]).map(k => k.nome).sort((a, b) => CAMADA.indexOf(a) - CAMADA.indexOf(b)), prop = n => P[n].height / P[n].width;
    const pes = de('pes'), larPe = Math.max(md.pe[0][1] - md.pe[0][0], md.pe[1][1] - md.pe[1][0]), mola = pes.includes('Botas de Mola'), altMola = larPe * 1.3 / .67, sobe = mola ? altMola * .25 : 0;
    const Y = f => chao - sobe - h * f / 100, X = v => cx + v, meio = (cabE + cabD) / 2, cinto = mix ? R[8] : CINTO_NOVO[raca] ? CINTO_NOVO[raca][cl][sx === 'f' ? 1 : 0] : CINTO[cl][(sx === 'f' ? 4 : 0) + ['humano', 'elfo', 'anao', 'gnomo'].indexOf(raca)];
    // lados do tronco numa altura qualquer
    const T = md.t.length ? md.t : [[50, -42, 34], [42, -52, 42], [35, -53, 50]], lados = f => { if (f >= T[0][0]) return [T[0][1], T[0][2]]; for (let i = 1; i < T.length; i++) if (f >= T[i][0]) { const a = T[i - 1], b = T[i], t = (a[0] - f) / (a[0] - b[0]); return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; } const z = T[T.length - 1]; return [z[1], z[2]]; };
    const pernas = f => md.pernas.reduce((a, b) => !a || Math.abs(b[0] - f) < Math.abs(a[0] - f) ? b : a, null), axila = Math.max(T[0][0], gola - 21), chapeus = de('cabeca'), fecha = chapeus.some(n => CABECA[n] && CABECA[n].fecha), capa = tem('Capa da Sombra');
    // corpo, com o cabelo preso quando usa capuz ou chapéu fechado
    const [corpo, xc] = tela(LT, AT, E); xc.save();
    if (capa) { xc.beginPath(); if (raca === 'orc' && sx === 'f') { xc.rect(X(-38), Y(gola), 76, AT); xc.rect(0, Y(gola - 18), LT, AT); } else { const [ae, ad] = lados(axila), oe = X(Math.min(ae - 12, M.e[0] * .9)) + 5, od = X(Math.max(ad + 12, M.d[0] * .9)) - 5; [[X(cabE), Y(gola)], [X(cabD), Y(gola)], [od, Y(gola - 8)], [LT, Y(gola - 24)], [LT, AT], [0, AT], [0, Y(gola - 24)], [oe, Y(gola - 8)]].forEach(([u, v], i) => xc[i ? 'lineTo' : 'moveTo'](u, v)); xc.closePath(); } xc.ellipse(X(meio), Y((gola + 98) / 2), (cabD - cabE) / 2 + 1, h * (98 - gola) / 200 + 4, 0, 0, 7); xc.clip(); }
    xc.drawImage(corpo0, S, S - sobe, PECAS.L, PECAS.A); xc.restore();
    const [B, b] = tela(LT, AT, E), atras = f => { b.globalCompositeOperation = 'destination-over'; f(); b.globalCompositeOperation = 'source-over'; };
    b.drawImage(corpo, 0, 0, LT, AT);
    if (cl === 'barbaro' && (raca === 'draconato' || raca === 'minotauro') && (tem('Manto Vermelho') || de('armadura').some(n => TRONCO[n] && n !== 'Avental de Cozinheiro'))) {
      const n2 = nome.replace('barbaro', 'ladino'), im = await img(base(n2)), z = h / PECAS.corpos[n2].h, [ae, ad] = lados(axila), baixoB = { 'minotauro-m': 55, 'minotauro-f': 57.5, 'draconato-m': 61, 'draconato-f': 63 }[raca + '-' + sx], den = boi ? 14 : 8, [nu, y] = tela(LT, AT, E);
      y.drawImage(im, cx - PECAS.L / 2 * z, chao - sobe - PECAS.CHAO * z, PECAS.L * z, PECAS.A * z);
      // o verde do Ladrão vira couro
      const I = y.getImageData(0, 0, nu.width, nu.height), D = I.data; for (let o = 0; o < D.length; o += 4) { const g = D[o + 1]; if (g > D[o] * 1.05 && g > D[o + 2]) { D[o] = g * 1.05; D[o + 1] = g * .66; D[o + 2] = g * .44; } } y.putImageData(I, 0, 0);
      b.save(); b.beginPath(); for (const [a, o] of [[ae, -1], [ad, 1]]) { [[a - o * den, gola + 11], [a + o * 90, gola + 11], [a + o * 90, baixoB], [a + o * 4, baixoB], [a - o * (den + 8), axila], [a - o * (den + 8), gola + 2]].forEach(([u, v], j) => b[j ? 'lineTo' : 'moveTo'](X(u), Y(v))); b.closePath(); }
      b.clip(); b.clearRect(0, 0, LT, AT); b.drawImage(nu, 0, 0, LT, AT); b.restore();
    }
    // meia: cobre a cabeça inteira e deixa ver o rosto por baixo do tecido; a cabeça é acertada antes das roupas e o tecido vem depois delas
    let panoMeia, fundoMeia, topoMeia;
    if (tem('Meia na Cabeça')) {
      const n = 'Meia na Cabeça', mR = (rosE + rosD) / 2;
      const larg = (rosD - rosE) * .5 * 1.32, topo = Y(topoC + (chifre ? 1.5 : .5)), base = Y(queixo - 2.5), L = [[.27, .06, .94, topo, X(mR - larg), X(mR + larg)], [.95, .16, .84, base, X(mR - larg * .82), X(mR + larg * .82)]], [k, xk] = tela(LT, AT, E); moldar(xk, P[n], L);
      const I = xk.getImageData(0, 0, k.width, k.height), D = I.data, [mk, xm] = tela(LT, AT, E); xm.drawImage(k, 0, 0, LT, AT);
      for (let o = 0; o < D.length; o += 4) if (D[o + 3]) { const luz = D[o] + D[o + 1] + D[o + 2], no = (o / 4 / k.width) / E < topo + 2; if (!no && luz > 200) D[o + 3] *= .62; } xk.putImageData(I, 0, 0);
      // quem tem chifre fica com chifre e orelha para fora
      if (!chifre) {
      // cabelo e orelhas somem para dentro da meia
      const [c, xc2] = tela(LT, AT, E); xc2.drawImage(B, 0, 0, LT, AT); xc2.globalCompositeOperation = 'destination-in'; xc2.drawImage(mk, 0, 0, LT, AT);
      // o capuz verde do Ladrão fica; o que é cabelo, orelha ou pele fora da meia sai
      const ate = Math.round((raca === 'anao' && sx === 'm' ? base - 3 : Y(cl === 'ladino' ? queixo + (gola - 7 - queixo) * (raca === 'orc' ? .05 : raca === 'minotauro' ? -.5 : raca === 'draconato' ? .05 : .45) : queixo + (testa - queixo) * .12)) * E), G = b.getImageData(0, 0, LT * E, ate), H = G.data, larG = LT * E, verde = new Uint8Array(larG * ate);
      if (cl === 'ladino') {
        const vd = q => { const o = q * 4, r = H[o], g = H[o + 1], t = r + g + H[o + 2]; return H[o + 3] > 150 && g > r * 1.12 && t < 300 && t > 45; };
        for (let q = raca === 'orc' ? Math.round(Y(queixo + 5) * E) * larG : 0; q < verde.length; q++) if (vd(q)) { let z = 0; for (let v = -3; v <= 3; v += 3) for (let u = -3; u <= 3; u += 3) z += vd(q + v * larG + u); if (z > 5) for (let v = -5; v <= 5; v++) for (let u = -5; u <= 5; u++) { const t = q + v * larG + u; if (t >= 0 && t < verde.length) verde[t] = 1; } }
      }
      // pontinhos soltos, que não encostam no capuz, também saem
      const fila = [], liga = q => { if (verde[q] === 1 && H[q * 4 + 3] > 20) { verde[q] = 2; fila.push(q); } };
      for (let q = verde.length - larG; q < verde.length; q++) liga(q);
      while (fila.length) { const q = fila.pop(); liga(q - 1); liga(q + 1); liga(q - larG); liga(q + larG); }
      // buraco entre os dois lados do capuz vira a sombra de dentro dele
      for (let y = 0; y < ate; y++) { let e = -1, d = -1; const l = y * larG; for (let x = 0; x < larG; x++) if (verde[l + x] === 2) { if (e < 0) e = x; d = x; } const c = X(mR) * E, dentro = e >= 0 && e < c && d > c; for (let x = 0; x < larG; x++) if (verde[l + x] !== 2) { const o = (l + x) * 4; if (dentro && x > e && x < d) { H[o] = 18; H[o + 1] = 34; H[o + 2] = 24; H[o + 3] = 255; } else H[o + 3] = 0; } }
      b.putImageData(G, 0, 0); b.drawImage(c, 0, 0, LT, AT);
      // o rabo de cavalo da Orc desce atrás do ombro: sai o que estiver para fora do verde
      if (raca === 'orc' && sx === 'f') {
        const A = Math.round(h * .16 * E), G = b.getImageData(0, ate, larG, A), H = G.data, vd = cl === 'ladino' ? o => H[o + 3] > 150 && H[o + 1] > H[o] * 1.12 && H[o] + H[o + 1] + H[o + 2] > 60 : o => H[o + 3] > 150 && Math.max(H[o], H[o + 1], H[o + 2]) > 78;
        for (let y = 0; y < A; y++) { const l = y * larG; let e = 0; while (e < larG && !(vd((l + e) * 4) && vd((l + e + 3) * 4) && vd((l + e + 6) * 4))) e++; if (e < larG) for (let x = 0; x < e - 5; x++) H[(l + x) * 4 + 3] = 0; }
        b.putImageData(G, 0, ate);
      }
      }
      panoMeia = k; fundoMeia = mk; topoMeia = topo - (base - topo) * .3;
    }
    // apaga de um retângulo só o que é cor de pele, com a linha preta em volta
    const apagaPele = (x, y, w, a, cor, topo, raio, luz = .3, dif = .16) => {
      const x0 = Math.round(x * E), y0 = Math.round(y * E), W = Math.round(w * E), A = Math.round(a * E), I = b.getImageData(x0, y0, W, A), D = I.data, c = [1, 3, 5].map(j => parseInt(cor.slice(j, j + 2), 16)), sc = c[0] + c[1] + c[2];
      for (let o = 0; o < D.length; o += 4) { const s = D[o] + D[o + 1] + D[o + 2]; if (s < sc * luz || Math.abs(D[o] / s - c[0] / sc) + Math.abs(D[o + 1] / s - c[1] / sc) + Math.abs(D[o + 2] / s - c[2] / sc) > dif) D[o + 3] = 0; }
      const [mk, xm] = tela(W, A); xm.putImageData(I, 0, 0); b.save(); b.beginPath(); b.rect(x - 10, topo, w + 20, a + 14); b.clip(); b.globalCompositeOperation = 'destination-out';
      for (let r = 0; r <= raio; r += 2) for (let j = 0; j < 12; j++) b.drawImage(mk, x0 / E + r * Math.cos(j * Math.PI / 6), y0 / E + r * Math.sin(j * Math.PI / 6), W / E, A / E); b.restore();
    };
    // manga em diagonal (Gnomo): em cada coluna sobe pela pele da mão até a linha preta, e a barra da manga fica inteira
    const soltaManga = (x, w, y, a, cor) => {
      const x0 = Math.round(x * E), y0 = Math.round(y * E), W = Math.round(w * E), A = Math.round(a * E), I = b.getImageData(x0, y0, W, A), D = I.data, sc = [1, 3, 5].reduce((t, j) => t + parseInt(cor.slice(j, j + 2), 16), 0), f = 10 * E, ini = [];
      const pele = o => { const s = D[o] + D[o + 1] + D[o + 2], r = (D[o] - D[o + 1]) / s; return D[o + 3] > 200 && s > sc * .5 && r > .085 && r < .25; };
      for (let u = 0; u < W; u++) { ini[u] = -1; let v = A - 1; while (v >= 0 && !pele((v * W + u) * 4) && (v > A - 14 * E || D[(v * W + u) * 4 + 3] < 200 || D[(v * W + u) * 4] + D[(v * W + u) * 4 + 1] + D[(v * W + u) * 4 + 2] < 130)) v--; while (v >= 0 && pele((v * W + u) * 4)) ini[u] = v--; }
      for (let u = 0; u < W; u++) { let v = ini[u]; for (let t = 1; v < 0 && t <= f; t++) v = Math.max(ini[u - t] || -1, ini[u + t] || -1); if (v < 0) continue;
        // linha preta com o vazio em cima é contorno da mão antiga, não barra da manga
        for (let z = v; z >= 0 && z > v - 12 * E; z--) { const o = (z * W + u) * 4; if (D[o + 3] < 60) { v = z; break; } if (D[o + 3] > 200 && D[o] + D[o + 1] + D[o + 2] > 130) break; }
        for (; v < A; v++) D[(v * W + u) * 4 + 3] = 0; }
      b.putImageData(I, x0, y0);
    };
    // calçados: um para cada pé
    const tunica = /feiticeiro|clerigo/.test(cl), manto = tunica && /orc|draconato|minotauro/.test(raca), saiote = tunica && /gnome|draconato|minotauro/.test(raca), novaRaca = !duo && CINTO_NOVO[raca] && !/orc|gnome/.test(raca), bainha = raca === 'draconato' ? .085 : raca === 'minotauro' ? .046 : .055; // saiote: a túnica cobre o cano da bota
    for (const n of pes) for (const s of [0, 1]) {
      const [e, d, yb] = md.pe[s], lar = larPe, bx = s ? 1 : -1, q = PES[n], chaoPe = Y(yb) + 2;
      if (!q) { // chinelo: pé descalço na cor da pele, com a barra da calça por cima do tornozelo
        const pele = await figMao('pe-pele'), chi = await figMao('pe-chinelo'), W = pele.width, H = pele.height, cor = MAOS[nome][0][7], fora = X(s ? d : e), dentro = X(s ? e : d);
        const lg0 = pernas(9), peludo = raca === 'gnomo' && /bardo|barbaro/.test(cl), nu = (raca === 'gnomo' || cl === 'novato') && !dra && !peludo && (() => { const q = b.getImageData(Math.round(X((s ? lg0[3] + lg0[4] : lg0[1] + lg0[2]) / 2) * E), Math.round(Y(9) * E), 1, 1).data, c = [1, 3, 5].map(j => parseInt(cor.slice(j, j + 2), 16)), sc = c[0] + c[1] + c[2], t = q[0] + q[1] + q[2]; return t > sc * .62 && c.reduce((u, v, j) => u + Math.abs(v / sc - q[j] / t), 0) < .1; })();
        const k = (manto ? h * .17 : d - e + 10) / (W * .84), corte = chaoPe - (manto ? h * (raca !== 'orc' ? bainha : cl === 'clerigo' ? .05 : .035) : W * .84 * k * .56), lg = pernas(Math.max(6, (Y(0) - corte) / h * 100)), pa = X(s ? lg[3] : lg[1]), pz = X(s ? lg[4] : lg[2]);
        if (nu) apagaPele(Math.min(X(e), pa) - 6, Y(17), Math.max(X(d), pz) - Math.min(X(e), pa) + 12, chaoPe - Y(17) + 4, cor, Y(17), 5, .42, .11);
        else { b.save(); b.globalCompositeOperation = 'destination-out'; b.beginPath(); if (mix && dra) b.rect(Math.min(X(e), pa) - 6, corte, Math.max(X(d), pz) - Math.min(X(e), pa) + 12, AT); else b.rect(s ? cx : 0, corte, cx, AT); b.fill(); b.restore(); }
        if (!manto && !nu && !peludo) { b.strokeStyle = '#0c0808'; b.lineWidth = 3; b.lineCap = 'round'; b.beginPath(); b.moveTo(pa, corte - 1); b.quadraticCurveTo((pa + pz) / 2, corte + 3, pz, corte - 1); b.stroke(); }
        const [t, y] = tela(W, H); y.fillStyle = cor; y.fillRect(0, 0, W, H); y.globalCompositeOperation = 'multiply'; y.drawImage(pele, 0, 0); y.globalCompositeOperation = 'destination-in'; y.drawImage(pele, 0, 0); y.globalCompositeOperation = 'source-over'; y.drawImage(chi, 0, 0);
        // tornozelo no meio da perna, sola no chão e a asa encostada por fora da perna
        const ox = manto ? (fora + dentro) / 2 - bx * W * k * .19 : (pa + pz) / 2 * .8 + (dentro + bx * W * .84 * k * .27) * .2, poe = (x, corta) => { b.save(); b.translate(x, chaoPe + 4); b.scale(-bx * k, k); b.beginPath(); corta(); b.clip(); b.drawImage(t, -W * .715, -H * .943); b.restore(); }, linha = nu ? -H : (corte - 3 - chaoPe - 4) / k;
        atras(() => { poe(ox, () => b.rect(-W, linha, W * 2, H * 2)); poe(nu ? ox : (s ? pz - 5 : pa + 5) - bx * W * k * .149, () => b.rect(-W, -H, W * .845, H * .57)); }); continue;
      }
      const c0 = Math.min(P[n].width * .48, 999) && lar * q.alt / (q.mola ? .67 : 1) , a = q.mola ? altMola : c0, topo = q.l[0], ultima = q.l[q.l.length - 1], alt = a * (ultima[0] - topo[0]);
      const fTopo = (Y(0) - (chaoPe - alt)) / h * 100, pn = pernas(Math.min(fTopo, 22)), [pe0, pe1] = novaRaca && saiote ? (s ? [e, e + (d - e) * .5] : [d - (d - e) * .5, d]) : s ? [pn[3], pn[4]] : [pn[1], pn[2]],  f = q.cano || 4;
      const L = q.l.map(([v, l, r], i) => { const t = (v - topo[0]) / (ultima[0] - topo[0]), k = i === 0 ? 0 : i === 1 && q.l.length > 3 ? .12 : 1, x0 = pe0 - f + (e - q.folga - pe0 + f) * k, x1 = pe1 + f + (d + q.folga - pe1 - f) * k; const [l2, r2] = s ? [1 - r, 1 - l] : [l, r]; return [v, l2, r2, chaoPe - alt + alt * t, X(x0), X(x1)]; });
      if (q.mola) L.push([.98, L[L.length - 1][1], L[L.length - 1][2], chaoPe + sobe, L[L.length - 1][4], L[L.length - 1][5]]);
      const lado = im => { const [c, x] = tela(im.width, im.height); x.beginPath(); x.rect(s ? im.width * .49 : 0, 0, im.width * (s ? .51 : .49), im.height); x.clip(); x.drawImage(im, 0, 0); return c; };
      const furo = q.furo && (s ? q.furo.map(([u, v]) => [1 - u, v]) : q.furo), fr = lado(frente(n + s, P[n], furo));
      // o sapato antigo some embaixo do novo
      if (novaRaca && saiote) { // em cada coluna sobe do chão até a barra da túnica, e a linha preta da barra fica
        const x0 = Math.round((X(e) - 8) * E), y0 = Math.round(Y(raca === 'draconato' ? 13 : 11) * E), W = Math.round((d - e + 16) * E), A = Math.round((chaoPe + 6 - Y(raca === 'draconato' ? 13 : 11)) * E), I = b.getImageData(x0, y0, W, A), D = I.data;
        for (let i = 0; i < W; i++) { let j = A - 1; for (; j >= 0; j--) { const o = (j * W + i) * 4, t = D[o] + D[o + 1] + D[o + 2]; if (D[o + 3] > 200 && (D[o + 2] > D[o] + 25 || (t > 250 && D[o + 1] / t > .345))) break; } for (j = Math.max(raca === 'draconato' ? Math.round(A - (alt * .7 + 6) * E) : 0, j < 0 ? 0 : j + Math.round(4 * E)); j < A; j++) D[(j * W + i) * 4 + 3] = 0; }
        b.putImageData(I, x0, y0);
      }
      b.save(); b.globalCompositeOperation = 'destination-out'; b.beginPath(); if (mix && dra) b.rect(X(e) - 5, chaoPe - alt * .62, d - e + 10, alt); else b.rect(s ? cx : 0, chaoPe - (saiote ? h * bainha : alt * .62), cx, alt); b.fill(); b.restore();
      if (saiote) { atras(() => { b.save(); b.beginPath(); b.rect(0, Y(novaRaca ? 22 : 9), LT, AT); b.clip(); moldar(b, lado(P[n]), L); b.restore(); }); continue; }
      atras(() => moldar(b, lado(P[n]), L)); moldar(b, fr, L);
    }
    const joelho = () => { const n = 'Joelheiras do Carisma'; if (!tem(n)) return; let m; const im = P[n], lg = de('armadura').some(k => (TRONCO[k] || {}).longo) ? null : pernas(26), ok = lg && lg[0] >= 14, _m = Math.max(...pes.map(k => PES[k] ? 22 : 0), ok ? lg[0] : 26), ult = md.pernas[md.pernas.length - 1][0], barraM = pes.some(k => PES[k]) || manto || de('armadura').some(k => (TRONCO[k] || {}).longo) ? 0 : cl === 'feiticeiro' ? ult : cl === 'clerigo' && raca !== 'gnomo' ? 22 : 0, [volta, xv] = tela(LT, AT, E); m = _m; if (barraM) { m = barraM - 5; xv.drawImage(B, 0, 0, LT, AT); } for (const s of [0, 1]) { const [e, d] = ok ? (s ? [lg[3], lg[4]] : [lg[1], lg[2]]) : (s ? [md.pe[1][0] - 4, md.pe[1][0] + 34] : [md.pe[0][1] - 34, md.pe[0][1] + 4]), w = Math.min(d - e + 8, h * .125), a = w * 1.25; b.drawImage(im, s ? im.width * .53 : 0, 0, im.width * .47, im.height, X((e + d) / 2) - w / 2, Y(m) - a / 2, w, a); } if (barraM) { b.save(); b.beginPath(); b.rect(0, 0, LT, Y(barraM + 1.2)); b.clip(); b.drawImage(volta, 0, 0, LT, AT); b.restore(); } };
    // roupas do tronco
    const armad = de('armadura').filter(n => TRONCO[n]);
    const vestirTronco = (n, q, y, g, barra, cinta) => {
      const b = y, atras = f => { b.globalCompositeOperation = 'destination-over'; f(); b.globalCompositeOperation = 'source-over'; };
      const fr = frente(n, P[n], q.furo), cint = Math.max(barra + 3, Math.min(axila - 4, cinta)), [ae, ad] = lados(axila), [ce, cd] = lados(cint), be = lados(Math.max(barra, baixo)), mb = (be[0] + be[1]) / 2, lb = q.saia ? Math.max(Math.min((ad - ae) * q.saia, md.pe[1][1] - md.pe[0][0] + 26), be[1] - be[0] + 16) / 2 : 0;
      const alvo = [[gola + (q.sobe || 0), ae - g, ad + g], [axila, ae - g, ad + g], [cint, ce - g, cd + g], [barra, ...(q.saia ? [mb - lb, mb + lb] : [be[0] - g, be[1] + g])]], L = q.l.map((l, i) => {
        if (!q.reto) return [...l, Y(alvo[i][0]), X(alvo[i][1]), X(alvo[i][2])];
        const f = gola + (barra - gola) * (l[0] - q.l[0][0]) / (q.l[3][0] - q.l[0][0]), [e, d] = f > axila ? [ae, ad] : lados(Math.max(f, baixo)); return [...l, Y(f), X(e - g), X(d + g)];
      });
      if (q.furo) atras(() => moldar(b, P[n], L)); moldar(b, fr, L);
    };
    // corta de uma roupa o que está fora da faixa e passa para o herói
    const porBaixo = (f, corta) => { const [k, y] = tela(LT, AT, E); f(y); y.globalCompositeOperation = 'destination-out'; corta(y); b.drawImage(k, 0, 0, LT, AT); };
    const soMeio = y => { const [ae, ad] = lados(axila); y.fillRect(0, 0, X(ae * .8), Y(cinto - 3)); y.fillRect(X(ad * .8), 0, LT, Y(cinto - 3)); y.fillRect(0, 0, LT, Y(gola + 1)); }; // debaixo da capa só o meio aparece
    armad.forEach(n => {
      const q = TRONCO[n], veste = y => vestirTronco(n, q, y, boi ? 9 : 4, q.longo ? q.longo : cinto - 5, cinto + 2);
      if (capa) porBaixo(veste, soMeio); else veste(b);
    });
    // manto: cai por trás do corpo e dos braços; na frente ficam só a gola, os ombros e o cordão
    let fundoManto = null;
    if (tem('Manto Vermelho')) {
      const n = 'Manto Vermelho', im = P[n], omb = Math.min(118, Math.max(...(PECAS.corpos[boi && cl === 'barbaro' ? nome.replace('barbaro', 'ladino') : nome].lg).slice(12, 15)) / 2), pes2 = (md.pe[1][1] - md.pe[0][0]) / 2, pesc = Math.max(24, (rosD - rosE) * .56), mR = (rosE + rosD) / 2, om = raca !== 'minotauro' ? 0 : sx === 'm' ? 6 : 1.5, L = [[.02, .34, .66, Y(gola + 5 + om * .5), X(mR - pesc), X(mR + pesc)], [.12, .19, .81, Y(gola - 4.5 + om), X(-omb * .93), X(omb * .93)], [.25, .13, .87, Y(Math.max(axila + 2, gola - 15)), X(-omb - 7), X(omb + 7)], [.83, 0, 1, Y(20), X(M.e[0] - 20), X(M.d[0] + 20)], [1, .07, .93, Y(9), X(Math.min(M.e[0] - 8, -pes2)), X(Math.max(M.d[0] + 8, pes2))]];
      const [f, xf] = tela(im.width, im.height); xf.beginPath(); MANTO.forEach(z => { z.forEach(([u, v], i) => xf[i ? 'lineTo' : 'moveTo'](u * im.width, v * im.height)); xf.closePath(); }); xf.clip(); xf.drawImage(im, 0, 0);
      const I = xf.getImageData(0, 0, f.width, f.height), D = I.data; for (let o = 0; o < D.length; o += 4) if (Math.abs((o / 4 % f.width) / f.width - .498) < .072 && D[o] > 38 && D[o] < 125 && D[o + 1] < 30 && D[o + 2] < 60) D[o + 3] = 0; xf.putImageData(I, 0, 0);
      fundoManto = () => atras(() => moldar(b, im, L)); moldar(b, f, L);
    }
    // pochete: a tira acompanha a cintura e a parte de trás dela some atrás do corpo
    if (tem('Pochete de Ouro')) { const n = 'Pochete de Ouro', [ce, cd] = lados(cinto), w = cd - ce + 8, a = w * prop(n) * 1.08, por = im => b.drawImage(im, X((ce + cd) / 2) - w / 2, Y(cinto) - a * .4, w, a); por(frente(n, P[n], POCHETE)); }
    if (tem('Amuleto da Sorte')) { const n = 'Amuleto da Sorte', [ae, ad] = lados(axila), w = Math.max(56, (ad - ae) * .62); b.drawImage(P[n], X((ae + ad) / 2) - w / 2, Y(gola + 1), w, w * prop(n)); }
    if (tem('Colar de Dentes')) { const n = 'Colar de Dentes', [ae, ad] = lados(axila), w = Math.max(62, (ad - ae) * .9); b.drawImage(P[n], X((ae + ad) / 2) - w / 2, Y(gola + 2), w, w * prop(n)); }
    // rosto e barba voltam para a frente da roupa
    if (de('armadura').length || tem('Amuleto da Sorte') || tem('Colar de Dentes')) {
      b.save(); b.beginPath(); const mR = (rosE + rosD) / 2, mj = queixo + (testa - queixo) * .36;
      b.moveTo(X(rosE), Y(testa)); b.lineTo(X(rosE), Y(mj)); b.quadraticCurveTo(X(rosE + 4), Y(queixo + 1), X(mR), Y(queixo - .6)); b.quadraticCurveTo(X(rosD - 4), Y(queixo + 1), X(rosD), Y(mj)); b.lineTo(X(rosD), Y(testa)); b.closePath();
      if (raca === 'anao' && sx === 'm' && !duo) { const k = cl === 'clerigo' ? 1.1 : 1, z = cl === 'feiticeiro' ? BARBA.slice(0, 5) : BARBA; z.forEach(([u, v], i) => b[i ? 'lineTo' : 'moveTo'](X(-u * k), Y(v))); [...z].reverse().forEach(([u, v]) => b.lineTo(X(u * k), Y(v))); b.closePath(); }
      if (raca === 'gnome' && sx === 'm' && !duo && BARBA_GNOME[cl]) { const z = BARBA_GNOME[cl]; z.forEach(([u, v], i) => b[i ? 'lineTo' : 'moveTo'](X(mR - u), Y(v))); [...z].reverse().forEach(([u, v]) => b.lineTo(X(mR + u), Y(v))); b.closePath(); }
      if (mix && cl === 'novato' && sx === 'm' && BARBA_MIX[raca]) { const z = BARBA_MIX[raca], c = raca === 'gnome_gnomo' ? 0 : raca === 'anao_elfo' ? 1 : mR; z.forEach(([u, v], i) => b[i ? 'lineTo' : 'moveTo'](X(c - u), Y(v))); [...z].reverse().forEach(([u, v]) => b.lineTo(X(c + u), Y(v))); b.closePath(); }
      b.clip(); b.drawImage(corpo, 0, 0, LT, AT); b.restore();
      if (mix && cl !== 'novato' && (sx === 'm' ? BARBA_MIX[raca] || raca === 'anao' || raca === 'gnome' : TRANCA.includes(raca) && nome !== 'clerigo-anao_gnome-f')) b.drawImage(soBarba(corpo, cl, raca, sx, duo, R, X, Y), 0, 0, LT, AT);
    }
    if (capa) {
      const n = 'Capa da Sombra', [ae, ad] = lados(axila), my = (M.e[1] + M.d[1]) / 2, L = [[.06, .3, .7, Y(97), X(cabE - 7), X(cabD + 7)], [.245, .3, .7, Y(gola + 1), X(cabE - 7), X(cabD + 7)], [.32, .19, .81, Y(gola - 6), X(Math.min(ae - 12, M.e[0] * (raca === 'minotauro' ? .86 : raca === 'draconato' ? 1.16 : .9))), X(Math.max(ad + 12, M.d[0] * (raca === 'minotauro' ? .86 : raca === 'draconato' ? 1.16 : .9)))], [.62, .02, .98, chao - sobe + my - h * .015, X(M.e[0] - (raca === 'minotauro' ? 34 : raca === 'draconato' ? 32 : 24)), X(M.d[0] + (raca === 'minotauro' ? 34 : raca === 'draconato' ? 32 : 24))], [.97, .1, .9, Y(6), X(md.pe[0][0] - 4), X(md.pe[1][1] + 4)]];
      atras(() => moldar(b, P[n], L)); moldar(b, frente(n, P[n], CAPA), L);
    }
    joelho();
    // barba de aço: a boca da peça fica na boca do rosto
    const mR = (rosE + rosD) / 2, boca = queixo + (testa - queixo) * (sx === 'm' ? -.06 : .2);
    if (tem('Barba de Aço')) { const n = 'Barba de Aço', [ae, ad] = lados(axila), w = Math.max((rosD - rosE) * 1.5, (ad - ae) * .9), a = w * prop(n); b.drawImage(P[n], X(mR) - w / 2, Y(boca) - a * .26, w, a); }
    // cabeça: peruca, chapéus e galinha
    let alto = Y(topoC);
    const comMeia = chapeus.includes('Meia na Cabeça');
    chapeus.forEach((n, ord) => {
      const i = ord - comMeia;
      if (n === 'Meia na Cabeça') { b.save(); if (chapeus.length > 1) { b.beginPath(); b.rect(0, Y(topoC - 2), LT, AT); b.clip(); } b.drawImage(panoMeia, 0, 0, LT, AT); atras(() => b.drawImage(fundoMeia, 0, 0, LT, AT)); b.restore(); alto = Math.min(alto, chapeus.length > 1 ? Y(topoC) : topoMeia); return; }
      if (n === 'Auréola de Arame') { const w = (cabD - cabE) * 1.2, a = w * prop(n), y = Y(topoC + .5) - w * .24 - a * .15; atras(() => b.drawImage(P[n], X(meio) - w * .53, y, w, a)); alto = Math.min(alto, y); return; }
      if (n === 'Peruca Mágica') {
        const lar = rosD - rosE, L = [[.44, .29, .7, Y(testa - 1), X(rosE - 2), X(rosD + 2)], [.77, .29, .7, Y(queixo - 1), X(rosE - 2), X(rosD + 2)]];
        b.save(); b.globalCompositeOperation = 'destination-out'; b.fillRect(X(meio) - lar * 1.6, 0, lar * 3.2, Y(testa + 3)); b.restore();
        atras(() => moldar(b, P[n], L)); moldar(b, frente(n, P[n], PERUCA), L); alto = Math.min(alto, L[0][3] - .42 * (L[1][3] - L[0][3]) / .33); return;
      }
      const q = CABECA[n], lar = Math.min(cabD - cabE, q.max ? 72 : 999) * (raca === 'orc' ? 1.2 : 1), w = lar * q.k / (q.b - q.a), a = w * prop(n), yb = Y(testa + (q.sobe ? (topoC - testa) * q.sobe : 0) - (raca === 'orc' ? 1 : 0) + (raca === 'gnomo' && n === 'Elmo de Chifre' ? 2.5 : 0)) - i * h * .075, gi = q.g * Math.PI / 180;
      const poe = im => { b.save(); b.translate(X(meio), yb); b.rotate(gi); b.drawImage(im, -w * (q.a + q.b) / 2, -a * q.y, w, a); b.restore(); };
      if (q.fecha && !i && !chifre && !comMeia) { b.save(); b.globalCompositeOperation = 'destination-out'; const mw = n === 'Chapéu Pontudo' ? w : n === 'Gorro de Jardim' ? w * .2 : w * (q.b - q.a) / 2 - 1, my = yb - h * .012; b.beginPath(); [[-mw, my], [-mw, my - h * .035], [-mw - 26, my + h * .03], [-mw - 90, my + h * .16], [-LT, -AT], [LT, -AT], [mw + 90, my + h * .16], [mw + 26, my + h * .03], [mw, my - h * .035], [mw, my]].forEach(([u, v], j) => b[j ? 'lineTo' : 'moveTo'](X(meio) + u, v)); b.fill(); b.restore(); }
      if (q.furo) atras(() => poe(P[n])); poe(i ? P[n] : frente(n, P[n], q.furo));
      alto = Math.min(alto, yb - a * (q.y - (n === 'Chapéu Pontudo' ? .12 : n === 'Elmo de Chifre' ? .4 : n === 'Coroa de Papelão' ? .2 : .05)));
    });
    // chifres furam o capuz, a meia e a peruca
    if (chifre && (capa || comMeia || chapeus.includes('Peruca Mágica'))) {
      const [k, y] = tela(LT, AT, E), m = (cabE + cabD) / 2, r = (cabD - cabE) / 2, pe0 = testa - (mix && /gnom/.test(raca) ? 8.5 : 4.5); y.beginPath();
      for (const o of [-1, 1]) { (boi ? [[r - 3, pe0], [r + 90, pe0], [r + 90, 130], [r - 3, 130]] : [[r * .4, testa + 2.5], [r * .75, testa - 1.5], [r + 6, testa - 2.5], [r + 40, testa - 1], [r + 40, 130], [r * .4, 130]]).forEach(([u, v], j) => y[j ? 'lineTo' : 'moveTo'](X(m + o * u), Y(v))); y.closePath(); }
      y.save(); y.clip(); y.drawImage(corpo0, S, S - sobe, PECAS.L, PECAS.A); y.restore();
      const I = y.getImageData(0, 0, k.width, Math.round(Y(pe0 - .5) * E)), D = I.data; for (let o = 0; o < D.length; o += 4) { const a = Math.max(D[o], D[o + 1], D[o + 2]); if (a > 70 && (a - Math.min(D[o], D[o + 1], D[o + 2])) / a > .46) D[o + 3] = 0; } 
      // só os pedaços grandes e com cor de chifre por perto: tira riscos soltos da orelha
      const w = k.width, vis = new Uint8Array(D.length / 4), perto = new Uint8Array(D.length / 4), v = 4.5 * E | 0;
      const cor = q => D[q * 4 + 3] > 150 && Math.max(D[q * 4], D[q * 4 + 1]) > 36, miolo = q => { let n = 0; for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) n += cor(q + (y * w + x) * E | 0); return n > 20; };
      for (let q = 0; q < perto.length; q++) if (cor(q) && miolo(q)) for (let y = -v; y <= v; y++) for (let x = -v; x <= v; x++) perto[q + y * w + x] = 1;
      for (let q = 0; q < perto.length; q++) if (!perto[q]) D[q * 4 + 3] = 0;
      for (let q = 0; q < vis.length; q++) { if (vis[q] || D[q * 4 + 3] < 40) continue; const L = [q]; vis[q] = 1; for (let j = 0; j < L.length; j++) for (const u of [L[j] - 1, L[j] + 1, L[j] - w, L[j] + w]) if (u >= 0 && u < vis.length && !vis[u] && D[u * 4 + 3] >= 40) { vis[u] = 1; L.push(u); } if (L.length < h * h * .0012 * E * E) for (const u of L) D[u * 4 + 3] = 0; }
      y.putImageData(I, 0, 0);
      b.drawImage(k, 0, 0, LT, AT);
    }
    // argola: as pontas entram nas narinas
    if (tem('Argola de Nariz')) { const n = 'Argola de Nariz', w = (rosD - rosE) * (boi ? .44 : .3), nar = queixo + (testa - queixo) * (boi ? .31 : dra ? .45 : .4); b.drawImage(P[n], X(mR) - w / 2, Y(nar) - w * prop(n) * .12, w, w * prop(n)); }
    if (tem('Bigode Postiço')) { const n = 'Bigode Postiço', w = (rosD - rosE) * 1.25, a = w * prop(n); b.save(); b.translate(X(mR), Y(queixo + (testa - queixo) * .27)); b.rotate(-5 * Math.PI / 180); b.drawImage(P[n], -w / 2, -a * .5, w, a); b.restore(); }
    if (P.Galinha) { const g = P.Galinha, w = 62 * tam, a = g.height * .72; b.drawImage(g, 0, 0, g.width, a, X(meio) - w / 2, alto - w * a / g.width + 9, w, w * a / g.width); }
    // atrás de tudo: sombra, trambolhos e a arma que não coube nas mãos
    const [C, x] = tela(LT, AT, E);
    x.fillStyle = 'rgba(0,0,0,.38)'; x.beginPath(); x.ellipse(cx, chao - 2, M.pe * .62, 8, 0, 0, 7); x.fill();
    // montaria à esquerda, virada para fora, capanga à direita, o resto onde sobrar; quem divide o lado fica mais ao fundo
    const lotado = { '-1': 0, 1: 0 }, slotDe = n => (eq.find(k => k.nome === n) || {}).slot;
    Object.keys(GRANDES).filter(tem).sort((p, q) => !slotDe(p) - !slotDe(q)).map(n => { const l = slotDe(n) === 'montaria' ? -1 : slotDe(n) === 'capanga' ? 1 : lotado[-1] <= lotado[1] ? -1 : 1; return [n, l, lotado[l]++]; }).sort((p, q) => q[2] - p[2])
      .forEach(([n, l, f]) => { const a = GRANDES[n], w = a / prop(n), px = cx + l * (slotDe(n) ? Math.max(120, PECAS.L / 2 - w * .4) : 74 + w * .3); const ex = Math.max(S, Math.min(S + PECAS.L - w, px - w / 2)), vira = slotDe(n) === 'montaria'; x.save(); if (vira) { x.translate(ex * 2 + w, 0); x.scale(-1, 1); } x.drawImage(P[n], ex, chao - a + 2 - f * 60, w, a); x.restore(); });
    // item preso nas costas quando não sobra mão
    const costa = (n, l) => { // a ponta sai por cima do ombro e o resto desce em diagonal até o outro lado
      const [a0, gx0, , , , grosso = 1] = ARMAS[n] || [160, .5], gx = n === 'Arco de Folhas' ? .75 : gx0, omb = Math.max(...PECAS.corpos[nome].lg.slice(12, 15)) / 2, yp = Y(gola) - h * .15;
      const a = Math.min((a0 ? Math.max(a0 * 1.15, 235) : 300) * tam, (chao - sobe - 14 - yp) / Math.cos(40 * Math.PI / 180)), w = a / prop(n) * grosso;
      x.save(); x.translate(cx + l * (Math.max(omb * .78, (cabD - cabE) / 2 + 8) + 40), yp); if (l > 0) x.scale(-1, 1); x.rotate(-40 * Math.PI / 180); x.drawImage(P[n], -w * gx, 0, w, a); x.restore();
    };
    const MM = capa && novaRaca ? MAOS[nome].map(([a, y, ...r]) => [a, y + h * .055, ...r]) : MAOS[nome], larMao = Math.max(...MM.map(q => q[4] - q[3])) * (raca === 'gnome' ? 1.04 : 1.18), mangaLarga = nome.startsWith('feiticeiro-orc');
    // troca a mão do desenho pela que segura: apaga a antiga, põe a nova por baixo da manga, o item e os dedos por cima dele
    const mao = async (i, tipo, giro, item) => {
      const [px, py, , e, d, base, nua0, cor] = MM[i], nua = capa && novaRaca ? 0 : nua0, l = i ? 1 : -1, q = PEGADA[tipo], k = larMao / q.larg, fig = await maoDe(tipo, cor), X0 = X(px), Y0 = chao - sobe + py, ex = (e + d) / 2;
      const solta = raca === 'gnome' && !duo && !nua; if (solta) soltaManga(X(e) - 12, d - e + 24, Y0 - 24, 34, cor);
      const [antes, xa] = tela(LT, AT, E); xa.drawImage(B, 0, 0, LT, AT);
      if (!mangaLarga) {
        apagaPele(X(e) - 4, Y0 - 1, d - e + 8, base - py + (novaRaca ? 14 : 5), cor, Y0, novaRaca ? 8 : 6);
      }
      const naMao = f => { b.save(); b.translate(X0, Y0); if (l > 0) b.scale(-1, 1); b.rotate(giro * Math.PI / 180); b.scale(k, k); b.translate(-q.pulso[0], -q.pulso[1] - (nua ? 0 : 24)); f(); b.restore(); };
      naMao(() => { b.beginPath(); b.rect(-20, solta ? -12 : q.pulso[1] - (nua ? 12 : 5), 500, 700); b.clip(); b.drawImage(fig, -12, -12); });
      // a manga e o braço voltam por cima do pulso
      xa.globalCompositeOperation = 'destination-in'; const fim = nua ? h * .025 : 1, gr = xa.createLinearGradient(0, Y0 - 1, 0, Y0 + fim); gr.addColorStop(0, '#000'); gr.addColorStop(1, 'transparent'); xa.fillStyle = gr; xa.fillRect(0, 0, LT, AT);
      const braco = () => { const dir = mangaLarga && tipo === 'vara', a = X(e) - (dir && l > 0 ? -(d - e) * .3 : l > 0 ? 3 : 12), z = X(d) + (dir && l < 0 ? -(d - e) * .3 : l < 0 ? 3 : 12), alt = tipo === 'cabo' ? (d - e) * 1.1 : 30; b.save(); b.beginPath(); b.rect(a, Y0 - alt, z - a, alt + 30); b.clip(); b.drawImage(antes, 0, 0, LT, AT); b.restore(); };
      if (tipo !== 'cabo') braco();
      if (item) {
        const t = giro * Math.PI / 180, dx = (q.cabo[0] - q.pulso[0]) * k, dy = (q.cabo[1] - q.pulso[1] - (nua ? 0 : 24)) * k; item(X0 - l * (dx * Math.cos(t) - dy * Math.sin(t)), Y0 + dx * Math.sin(t) + dy * Math.cos(t), l);
        naMao(() => { b.beginPath(); q.frente.forEach(([u, v], j) => b[j ? 'lineTo' : 'moveTo'](u, v)); b.closePath(); b.clip(); b.drawImage(fig, -12, -12); });
        if (tipo === 'cabo') braco();
      }
      if (capa && novaRaca) naMao(() => { const [u, v] = q.pulso; b.strokeStyle = '#0c0808'; b.lineWidth = 13; b.beginPath(); b.moveTo(u - 77, v + 20); b.quadraticCurveTo(u, v + 6, u + 81, v + 20); b.stroke(); }); // boca da manga da capa
      const anel = () => { if (i === mAnel) naMao(() => { const g = k > 0 && 1.8; b.translate(q.dedo[0], q.dedo[1]); b.rotate(q.dedo[2] * Math.PI / 180); b.drawImage(aro, -42 * g, -30 * g, 84 * g, 60 * g); }); };
      anel();
      // onde o cabo passa e como redesenhar a mão por cima dele
      if (tipo === 'barra' || tipo === 'unha') { const c = q.cabo || [175, 300]; return { x: X0 - l * (c[0] - q.pulso[0]) * k, y: Y0 + (c[1] - q.pulso[1] - (nua ? 0 : 24)) * k, cima: () => { naMao(() => { b.beginPath(); b.rect(-20, q.pulso[1] - (nua ? 12 : 5), 500, 700); b.clip(); b.drawImage(fig, -12, -12); }); braco(); anel(); } }; }
    };
    // arma de duas mãos: deitada na frente do corpo, com os dois punhos no cabo; só o cabo estica
    const segurar2 = async (n, unha) => {
      const im = P[n], W = im.width, H = im.height;
      if (n === 'Arco de Folhas') { // arco puxado: uma mão no arco, a outra na corda com a flecha
        const m1 = await mao(1, unha ? 'unha' : 'barra', 0), [c, y] = tela(W, H); y.drawImage(im, 0, 0); y.clearRect(W * .895, H * .125, W, H * .775);
        let A; await mao(0, 'vara', 0, (mx, my) => { let a = 290 * tam; a = Math.min(a, (chao - sobe - my) / .5); const w = a / prop(n); A = [mx, my, a, w]; b.drawImage(c, mx - w * .47, my - a * .5, w, a); });
        const [mx, my, a, w] = A, px = m1.x, py = m1.y, fy = my - h * .05, ax = mx - 58 * tam;
        const risco = (P, l, cor) => { b.strokeStyle = cor; b.lineWidth = l; b.lineCap = 'round'; b.beginPath(); P.forEach(([u, v], j) => b[j ? 'lineTo' : 'moveTo'](u, v)); b.stroke(); }, corda = [[mx + w * .45, my - a * .4], [px, py], [mx + w * .45, my + a * .41]], haste = [[px, py], [ax, fy]];
        risco(corda, 3.4, '#1c1010'); risco(corda, 1.6, '#d9c8a4'); risco(haste, 6.5, '#0c0808'); risco(haste, 3.2, '#b98a52');
        b.save(); b.translate(ax, fy); b.rotate(Math.atan2(fy - py, ax - px)); b.scale(tam, tam); b.fillStyle = '#b9c4cc'; b.strokeStyle = '#0c0808'; b.lineWidth = 2.4; b.lineJoin = 'round'; b.beginPath(); [[20, 0], [-4, -8], [1, 0], [-4, 8]].forEach(([u, v], j) => b[j ? 'lineTo' : 'moveTo'](u, v)); b.closePath(); b.fill(); b.stroke(); b.restore();
        m1.cima(); return;
      }
      const e = await mao(0, 'barra', 0), d = await mao(1, unha ? 'unha' : 'barra', 0), dist = Math.hypot(d.x - e.x, d.y - e.y), meia = larMao * .5;
      b.save(); b.translate(e.x, e.y); b.rotate(Math.atan2(d.y - e.y, d.x - e.x));
      const parte = (v0, v1, x0, x1, gros, gx) => { b.save(); b.translate(x0, 0); b.rotate(-Math.PI / 2); b.drawImage(im, 0, v0 * H, W, (v1 - v0) * H, -gros * gx, 0, gros, x1 - x0); b.restore(); };
      if (n === 'Violão Desafinado') { // a caixa na mão que toca, o braço na outra
        const a = 265 * tam, w = a / prop(n), t = [-a * .2, a * .32, dist + meia * .2, dist + meia * .2 + a * .17];
        const p2 = (v0, v1, x0, x1) => { b.save(); b.translate(x1, 0); b.rotate(Math.PI / 2); b.drawImage(im, 0, v0 * H, W, (v1 - v0) * H, -w * .5, 0, w, x1 - x0); b.restore(); };
        p2(.48, 1, t[0], t[1]); p2(.17, .485, t[1] - 1, t[2] + 1); p2(0, .175, t[2], t[3]);
      } else {
        const [a0, c0, c1, sobra, grosso, vira] = DUAS[n], cab = Math.min(a0 * tam * c0, Math.max(a0 * tam * c0 * .7, e.x - meia - cx + PECAS.L / 2 - 6)), a = cab / c0, w = a / prop(n) * grosso, gx = ARMAS[n][1], fim = dist + meia + Math.max(sobra * tam, -dist * .3), ponta = a * (1 - c1);
        b.scale(1, vira); const y0 = -meia * 1.05;
        parte(c0 - .003, c1 + .003, y0, fim, w, gx); parte(0, c0, y0 - cab, y0, w, gx); parte(c1, 1, fim, fim + ponta, w, gx);
      }
      b.restore(); e.cima(); d.cima();
    };
    const segurar = async (n, i) => {
      const [a0, gx, g0, jeito0, extra = 0, grosso = 1] = ARMAS[n] || [160, .5, .8, 'cabo'], jeito = boi && /Machado|Marreta/.test(n) ? 'vara' : jeito0, l = i ? 1 : -1, m = i ? M.d : M.e;
      const poe = (ang, a, gy) => (mx, my) => { const w = a / prop(n) * grosso; b.save(); b.translate(mx, my); if (l > 0) b.scale(-1, 1); b.rotate(ang * Math.PI / 180); b.drawImage(P[n], -w * gx, -a * gy, w, a); b.restore(); };
      if (jeito === 'unha') return mao(i, 'unha', 4);
      if (jeito === 'braco') { const a = a0 * tam; poe(0, a, g0)(X(m[0]) + l * 4, chao - sobe + m[1] - h * .03); return; }
      const q = PEGADA[jeito === 'cabo' ? 'cabo' : 'vara'], [px, py, , , , , nua] = MM[i], k = larMao / q.larg, chaoMao = -py - (q.cabo[1] - q.pulso[1] - (nua ? 0 : 24)) * k - 1;
      if (jeito !== 'cabo') {
        let a = a0 ? a0 * tam : chaoMao / (jeito === 'taco' ? .87 : 1 - g0), gy = n === 'Violão Desafinado' && (h < 350 || boi) ? .41 : g0; // braço curto pega mais perto da caixa
        if (jeito === 'vara' && a * (1 - gy) > chaoMao) { if (n === 'Arco de Folhas' || n === 'Violão Desafinado') a = chaoMao / (1 - gy); else gy = 1 - chaoMao / a; }
        if (n === 'Regador de Combate') a = Math.min(a, chaoMao / (1 - gy));
        return mao(i, 'vara', jeito === 'taco' ? 8 : 0, poe(jeito === 'taco' ? -172 : -extra, a, gy));
      }
      // ponta para baixo: escolhe o giro do punho em que o item cabe maior, sem furar o chão nem sair do quadro
      const lado = PECAS.L / 2 + 14 - Math.abs(px), rel = grosso / prop(n) * .3; let a = a0 * tam, melhor = 0, giro = 12;
      for (const g of [12, 16, 8, 20, 4, 24, 28]) { const t = (q.ang + g) * Math.PI / 180, sn = Math.sin(t), cs = Math.cos(t), v = Math.min(1, chaoMao / (a * (g0 * cs + rel * sn)), lado / (a * (g0 * sn + rel * cs))); if (v > melhor + .03) { melhor = v; giro = g; } }
      return mao(i, 'cabo', giro, poe(-(180 - q.ang - giro) - extra, a * melhor, g0));
    };
    const maos = eq.filter(k => k.slot === 'mao' && P[k.nome]).sort((a, b) => !!a.jeitinho - !!b.jeitinho), segura = [], costas = [];
    let livres = 2; for (const k of maos) { if (k.maos <= livres) { livres -= k.maos; segura.push(k.nome); } else costas.push(k.nome); }
    const mAnel = tem('Anel Bonitinho') ? (segura[1] === 'Escudo de Tampa de Lixo' ? 0 : 1) : -1, aro = mAnel >= 0 && await figMao('aro');
    const iu = costas.indexOf('Unhas de Gel'); if (iu >= 0) { costas.splice(iu, 1); if (!segura[1]) segura[1] = 'Unhas de Gel'; }
    const duas = maos.find(k => k.maos === 2 && segura[0] === k.nome); // unha não vai nas costas
    costas.forEach((n, i) => costa(n, i % 2 ? 1 : -1));
    if (duas) await segurar2(duas.nome, segura[1] === 'Unhas de Gel');
    else for (const i of [0, 1]) { if (segura[i]) await segurar(segura[i], i); else if (i === mAnel) await mao(i, 'solta', 8); }
    if (fundoManto) fundoManto();
    x.drawImage(B, 0, 0, LT, AT);
    // encolhe um pouco só quando algo passaria do quadro (chifres, lança, molas)
    let k = 1; try { const D = x.getImageData(0, 0, LT * E, AT * E).data; let t = AT, e = LT, d = 0; for (let j = 0; j < AT; j += 2) for (let i = 0; i < LT; i += 2) if (D[(j * LT * E + i) * E * 4 + 3] > 90) { if (j < t) t = j; if (i < e) e = i; if (i > d) d = i; } k = Math.max(.8, Math.min(1, (PECAS.CHAO - 3) / (chao - t), (PECAS.L / 2 - 2) / Math.max(cx - e, d - cx))); } catch (e) { /* aberto direto do arquivo */ }
    const [f, xf] = tela(PECAS.L, PECAS.A, E); xf.drawImage(C, PECAS.L / 2 - cx * k, PECAS.CHAO - chao * k, LT * k, AT * k);
    const url = (t, q) => new Promise(ok => t.toBlob(b => ok(URL.createObjectURL(b)), 'image/webp', q));
    // retrato: a cabeça já com o chapéu
    const [r, xr] = tela(144, 144), lado = h * (mix ? Math.max(.4, (100 - queixo) / 100 * 1.32) : raca === 'gnomo' ? .52 : raca === 'gnome' ? .56 : raca === 'anao' ? .46 : raca === 'minotauro' ? .48 : raca === 'draconato' ? .36 : .42);
    xr.drawImage(C, (X(meio) - lado / 2) * E, (Y(queixo) + h * .07 - lado) * E, lado * E, lado * E, 0, 0, 144, 144);
    return [await url(f, .92), await url(r, .9)];
  }
  // devolve a figura pronta ou a última do mesmo herói, e troca na tela quando terminar
  function pegar(p, i) {
    const k = chave(p), nome = figNome(p), nu = [base(nome), base(nome, 1)];
    if (!(p.equip || []).length && !p.galinha) { ultimo.set(p.nome, [nome, nu]); return nu[i]; }
    const q = prontos.get(k); if (q) { ultimo.set(p.nome, [nome, q]); return q[i]; }
    const u = ultimo.get(p.nome), agora = u && u[0] === nome ? u[1] : nu;
    if (!fazendo.has(k)) {
      const pp = { nome: p.nome, sexo: p.sexo, classes: [...(p.classes || [])], racas: [...(p.racas || [])], equip: [...(p.equip || [])], galinha: p.galinha };
      fazendo.set(k, montar(pp).then(r => {
        prontos.set(k, r); fazendo.delete(k); if (prontos.size > 90) { const [v, L] = prontos.entries().next().value; prontos.delete(v); setTimeout(() => L.forEach(x => URL.revokeObjectURL(x)), 60000); }
        document.querySelectorAll('[data-veste]').forEach(el => { if (el.dataset.veste !== k) return; if (el.tagName === 'IMG') el.src = r[0]; else el.style.backgroundImage = `url('${r[1]}')`; });
      }).catch(() => fazendo.delete(k)));
    }
    return agora[i];
  }
  return { fig: p => pegar(p, 0), retrato: p => pegar(p, 1), chave: p => chave(p), montar, esperar: () => Promise.all(fazendo.values()) };
})();
