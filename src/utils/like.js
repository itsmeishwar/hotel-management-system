const { Op } = require('sequelize');
const sequelize = require('../config/database');

function like(pattern) {
  const operator = sequelize.getDialect() === 'postgres' ? Op.iLike : Op.like;
  return { [operator]: pattern };
}

module.exports = { like };
