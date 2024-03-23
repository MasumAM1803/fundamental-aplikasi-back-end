const { Pool } = require('pg');
const { nanoid } = require('nanoid');
const InvariantError = require('../../exceptions/InvariantError');
const NotFoundError = require('../../exceptions/NotFoundError');
const { mapDBToModel } = require('../../utils/playlistsongs');

class PlaylistSongsService {
  constructor() {
    this._pool = new Pool();
  }

  async addSongsPlaylist({
    playlistId, songId,
  }) {
    const id = `playlistsong-${nanoid(16)}`;

    const query = {
      text: 'INSERT INTO playlistsongs VALUES($1, $2, $3) RETURNING id',
      values: [id, playlistId, songId],
    };

    const result = await this._pool.query(query);

    if (!result.rows[0].id) {
      throw new InvariantError('Songs gagal ditambahkan kedalam Playlist');
    }

    return result.rows[0].id;
  }

  async getSongsPlaylist() {
    const result = await this._pool.query('SELECT * FROM playlistsongs');
    return result.rows.map(mapDBToModel);
  }

  async deleteSongsPlaylist(id) {
    const query = {
      text: 'DELETE FROM playlistsongs WHERE id = $1 RETURNING id',
      values: [id],
    };

    const result = await this._pool.query(query);

    if (!result.rows.length) {
      throw new NotFoundError('Song gagal dihapus didalam Playlist. Id tidak ditemukan');
    }
  }
}

module.exports = PlaylistSongsService;
