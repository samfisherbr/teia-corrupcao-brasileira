/** Textos do gráfico do IPC (pt/en/es), em módulo comum para servidor e navegador. */
export const TEXT = {
  pt: {
    title: 'Índice de Percepção da Corrupção',
    lead: '0 = percebido como muito corrupto; 100 = muito íntegro. O índice mede a percepção sobre o setor público. Série comparável desde 2012.',
    countries: 'Países', regions: 'Regiões', search: 'Buscar país', recent: 'Recentes', results: 'Resultados', none: 'Nenhum país encontrado.',
    limit: 'O Brasil fica sempre no gráfico. Compare com até 4.', brazil: 'Brasil', score: (y: number) => `Brasil em ${y}`,
    rank: (n: number) => `${n}º`, of: (n: number) => `de ${n} posições`, since: (y: number) => `pontos desde ${y}`,
    chart: 'Pontuação no IPC por ano, de 0 a 100', table: 'Ver os números em tabela', year: 'Ano',
    by: 'by Transparency International está licenciado sob', changes: 'Alterações: seleção de dados, gráfico, nomes traduzidos e variação calculada por este site.',
  },
  en: {
    title: 'Corruption Perceptions Index',
    lead: '0 = perceived as highly corrupt; 100 = very clean. The index measures perceptions of the public sector. Comparable series from 2012.',
    countries: 'Countries', regions: 'Regions', search: 'Search country', recent: 'Recent', results: 'Results', none: 'No country found.',
    limit: 'Brazil always stays on the chart. Compare it with up to 4.', brazil: 'Brazil', score: (y: number) => `Brazil in ${y}`,
    rank: (n: number) => `No. ${n}`, of: (n: number) => `out of ${n}`, since: (y: number) => `points since ${y}`,
    chart: 'CPI score by year, from 0 to 100', table: 'Show the figures as a table', year: 'Year',
    by: 'by Transparency International is licensed under', changes: 'Changes: data selection, chart, and change calculated by this site.',
  },
  es: {
    title: 'Índice de Percepción de la Corrupción',
    lead: '0 = percibido como muy corrupto; 100 = muy íntegro. El índice mide la percepción sobre el sector público. Serie comparable desde 2012.',
    countries: 'Países', regions: 'Regiones', search: 'Buscar país', recent: 'Recientes', results: 'Resultados', none: 'No se ha encontrado ningún país.',
    limit: 'Brasil permanece siempre en el gráfico. Compárelo con un máximo de 4.', brazil: 'Brasil', score: (y: number) => `Brasil en ${y}`,
    rank: (n: number) => `${n}.º`, of: (n: number) => `de ${n} puestos`, since: (y: number) => `puntos desde ${y}`,
    chart: 'Puntuación en el IPC por año, de 0 a 100', table: 'Ver las cifras en una tabla', year: 'Año',
    by: 'by Transparency International tiene licencia', changes: 'Cambios: selección de datos, gráfico, nombres traducidos y variación calculada por este sitio.',
  },
};
