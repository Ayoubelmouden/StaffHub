// Nombre de jours entre deux dates, début et fin inclus
const countDays = (start, end) => {
  const oneDay = 24 * 60 * 60 * 1000;
  return Math.round((new Date(end) - new Date(start)) / oneDay) + 1;
};

module.exports = { countDays };
