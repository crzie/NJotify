    package repository

    import "github.com/crzie/tpa-backend/model"

    type AlbumRepository interface {
        Save(album model.Album)
        GetAll() []model.Album
        GetAlbumsByUserId(userId uint) []model.Album
        GetById(albumId uint) *model.Album
    }
