# Chef Sil Signitures

Starter sample data only; replace it with your own library.

## Preview
Open `index.html` in a browser, or serve this folder with any static file server. No build step or dependencies are needed.

## Add dishes and photos
Edit `dishes.js` and add objects using the existing field structure. Keep IDs unique and stable. Put your image in `photos/` and set `photo` to its relative path, for example `photos/my-dish.jpg`. Missing images use a placeholder. Veggie dishes require `veggie: true` and an empty protein array; any protein tag excludes the veggie badge and filter.

## Deploy
Commit the contents of the repository root, enable GitHub Pages for the branch and root folder in repository Settings → Pages, and publish. Paths are relative, so project subpaths work. The dish library and photos are visible to anyone with access to the published site.
