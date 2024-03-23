const Joi = require('joi');

const MusicPayloadSchema = Joi.object({
  playlistId: Joi.string().required(),
  userId: Joi.string(),
});

module.exports = { MusicPayloadSchema };
