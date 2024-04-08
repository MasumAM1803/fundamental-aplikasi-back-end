/* eslint-disable camelcase */
const mapAlbumsToModel = ({
  id,
  name,
  year,
}) => ({
  id,
  name,
  year,
});

const mapAlbumToModel = ({
  id,
  name,
  year,
  cover_url,
}) => ({
  id,
  name,
  year,
  coverUrl: cover_url,
});

module.exports = { mapAlbumsToModel, mapAlbumToModel };
