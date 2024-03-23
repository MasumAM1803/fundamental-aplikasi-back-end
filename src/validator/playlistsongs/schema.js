const Joi = require('joi');

const PlaylistSongsPayloadSchema = Joi.object({
  playlistId: Joi.string().required(),
  // userId: Joi.string(),
});

module.exports = { PlaylistSongsPayloadSchema };
