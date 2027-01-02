const ApiError = require('./ApiError');

/**
 * Minimal Multer StorageEngine backed directly by Cloudinary v2 upload_stream.
 * Streams files without buffering up to 100MB into memory on Render free-tier instances.
 */
function createCloudinaryStorage({ cloudinary, isCloudinaryConfigured, getParams }) {
  return {
    _handleFile(req, file, cb) {
      if (!isCloudinaryConfigured) {
        if (file.stream && typeof file.stream.resume === 'function') {
          file.stream.resume();
        }
        return cb(new ApiError(503, 'File storage service is not configured'));
      }

      let settled = false;
      const done = (err, info) => {
        if (settled) return;
        settled = true;
        cb(err, info);
      };

      Promise.resolve()
        .then(() => (typeof getParams === 'function' ? getParams(req, file) : {}))
        .then((params) => {
          const uploadStream = cloudinary.uploader.upload_stream(params || {}, (err, result) => {
            if (err) return done(err);
            if (!result || !result.secure_url) {
              return done(new ApiError(502, 'Cloudinary upload did not return a valid URL'));
            }
            return done(null, {
              path: result.secure_url,
              secure_url: result.secure_url,
              filename: result.public_id,
              public_id: result.public_id,
              size: result.bytes,
              resource_type: result.resource_type,
              format: result.format,
            });
          });

          if (file.stream) {
            file.stream.on('error', (err) => done(err));
            uploadStream.on('error', (err) => done(err));
            file.stream.pipe(uploadStream);
          } else {
            uploadStream.end();
          }
        })
        .catch((err) => done(err));
    },

    _removeFile(req, file, cb) {
      const publicId = file && (file.public_id || file.filename);
      if (!isCloudinaryConfigured || !publicId) {
        return cb(null);
      }
      const options = { invalidate: true };
      if (file.resource_type) {
        options.resource_type = file.resource_type;
      }
      cloudinary.uploader.destroy(publicId, options, (err) => cb(err || null));
    },
  };
}

module.exports = { createCloudinaryStorage };
