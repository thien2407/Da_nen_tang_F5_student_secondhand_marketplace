// preparePhoto produces a JPEG with the longest side <=1600 before the cover enters the form.
export function localCover(uri: string) {
  return /^file:\/\/\/.+\.jpe?g$/i.test(uri) ? uri : null;
}
