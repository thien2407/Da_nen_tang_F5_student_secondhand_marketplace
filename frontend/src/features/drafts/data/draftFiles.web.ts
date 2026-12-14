// Store the compressed JPEG inside the same IndexedDB record as its form.
// Browser blob: URLs stop resolving as soon as their document closes.
export const draftFiles =
  typeof indexedDB === "undefined"
    ? null
    : {
        async copy(_account: string, _id: string, uri: string) {
          if (uri.startsWith("data:image/jpeg;base64,")) return uri;
          if (!uri.startsWith("blob:")) throw Error("Ảnh cục bộ không hợp lệ.");
          const blob = await (await fetch(uri)).blob();
          if (blob.type !== "image/jpeg") throw Error("Ảnh nén không hợp lệ.");
          return new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onerror = () => reject(reader.error);
            reader.onload = () => resolve(String(reader.result));
            reader.readAsDataURL(blob);
          });
        },
        exists(_account: string, _id: string, path: string) {
          return path.startsWith("data:image/jpeg;base64,");
        },
        remove() {
          /* deletion is atomic with the draft */
        },
      };
