const env = process.env.NODE_ENV || 'development';

const config = {
  development: require('./development'),
  production: require('./production'),
  testing: require('./testing')
};

module.exports = config[env];
