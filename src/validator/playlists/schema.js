const Joi = require('joi');

const MusicPayloadSchema = Joi.object({
  name: Joi.string().required(),
  owner: Joi.string(),
});

module.exports = { MusicPayloadSchema };
