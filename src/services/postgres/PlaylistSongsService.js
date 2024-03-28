const { Pool } = require('pg');
const { nanoid } = require('nanoid');
const InvariantError = require('../../exceptions/InvariantError');
const NotFoundError = require('../../exceptions/NotFoundError');
const AuthorizationError = require('../../exceptions/AuthorizationError');
const { mapDBToModel } = require('../../utils/playlistsongs');

class PlaylistSongsService {
  constructor() {
    this._pool = new Pool();
  }

  async addSongsPlaylist({ playlistId, songId }) {
    const checkSongInDatabase = await this.verifySongInDatabase(songId);
    if (!checkSongInDatabase) {
      throw new NotFoundError('Song tidak ditemukan didalam Database');
    }

    const id = `playlistsong-${nanoid(16)}`;

    const query = {
      text: 'INSERT INTO playlist_songs VALUES($1, $2, $3) RETURNING id',
      values: [id, playlistId, songId],
    };

    const result = await this._pool.query(query);

    if (!result.rows[0].id) {
      throw new InvariantError('Songs gagal ditambahkan kedalam Playlist');
    }

    return result.rows[0].id;
  }

  async getSongsPlaylist(playlistId) {
    const queryPlaylist = {
      text: `SELECT p.id, p.name, u.username FROM playlists AS p
            LEFT JOIN users AS u ON p.owner = u.id
            WHERE p.id = $1`,
      values: [playlistId],
    };
    const querySong = {
      text: `SELECT s.id, s.title, s.performer FROM playlist_songs AS ps
            JOIN songs AS s ON ps.song_id = s.id
            WHERE ps.playlist_id = $1`,
      values: [playlistId],
    };

    const resultPlaylist = await this._pool.query(queryPlaylist);
    const resultSongs = await this._pool.query(querySong);

    if (!resultPlaylist.rows.length && !resultSongs.rows.length) {
      throw new NotFoundError('Playlist tidak ditemukan');
    }

    return mapDBToModel(resultPlaylist.rows[0], resultSongs.rows);
  }

  async deleteSongsPlaylist(songId) {
    const query = {
      text: 'DELETE FROM playlist_songs WHERE song_id = $1 RETURNING song_id',
      values: [songId],
    };

    const result = await this._pool.query(query);

    if (!result.rows.length) {
      throw new InvariantError('Song gagal dihapus didalam Playlist. Id tidak ditemukan');
    }
  }

  async verifyPlaylistAccess(playlistId, userId) {
    try {
      await this.verifyPlaylistOwner(playlistId, userId);
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
    }
  }

  async verifyPlaylistOwner(playlistId, owner) {
    const query = {
      text: 'SELECT id, owner FROM playlists WHERE id = $1',
      values: [playlistId],
    };

    const result = await this._pool.query(query);
    if (!result.rows.length) {
      throw new NotFoundError('Playlist tidak ditemukan');
    }

    const playlist = result.rows[0];
    if (playlist.owner !== owner) {
      throw new AuthorizationError('Anda tidak berhak mengakses resource ini');
    }
  }

  async verifySongInDatabase(songId) {
    const query = {
      text: 'SELECT id FROM songs WHERE id = $1',
      values: [songId],
    };
    const { rowCount } = await this._pool.query(query);

    return rowCount;
  }
}

module.exports = PlaylistSongsService;
