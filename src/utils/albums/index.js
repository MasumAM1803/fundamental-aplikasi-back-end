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

const mapTempToModel = ({
  id,
  name,
  year,
  coverUrl,
}) => ({
  id,
  name,
  year,
  coverUrl,
});

module.exports = { mapAlbumsToModel, mapAlbumToModel, mapTempToModel };
