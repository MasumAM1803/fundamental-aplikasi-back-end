const { Pool } = require('pg');
const { nanoid } = require('nanoid');
const InvariantError = require('../../exceptions/InvariantError');
const NotFoundError = require('../../exceptions/NotFoundError');
const { mapDBToModel } = require('../../utils/playlistsongs');
const AuthorizationError = require('../../exceptions/AuthorizationError');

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
      text: `SELECT playlists.id, playlists.name, users.username FROM playlists
            LEFT JOIN users on playlists.owner = users.id
            WHERE playlists.id = $1`,
      values: [playlistId],
    };
    const querySong = {
      text: `SELECT songs.id, songs.title, songs.performer FROM playlist_songs
            JOIN songs on playlist_songs.song_id = songs.id
            WHERE playlist_id = $1`,
      values: [playlistId],
    };

    const resultPlaylist = await this._pool.query(queryPlaylist);
    const resultSongs = await this._pool.query(querySong);
    // return resultPlaylist.rows.map(mapDBToModel);
    return mapDBToModel(resultPlaylist.rows[0], resultSongs.rows);
    // return resultPlaylist.rows[0];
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
