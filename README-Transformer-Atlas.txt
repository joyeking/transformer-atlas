Transformer Atlas
==================

Open Transformer-Atlas.html in a modern browser to explore the offline site.
Manufacturer source links require internet access.

The source folder contains the website's HTML, CSS, JavaScript, and Three.js
license. To host the project, serve the source folder as a static website.
Transformer-Atlas.zip contains the same website source.

Gritti-15kV.csv and SCOTECH-33kV.csv contain the component registers.
The 15 kV Gritti unit is a reference for the Ethiopian voltage class. A
delivery of that particular model to Ethiopia has not been verified.
SCOTECH reports that its 33 kV unit was supplied to Ethiopia.
The 3D geometry is illustrative. Manufacturer approval is required to verify
replacement compatibility and part numbers for a particular transformer.

Deploying to Vercel
-------------------

This is a zero-dependency static site. vercel.json points Vercel at the
"source" directory, so no build command is needed.

1. Create an empty repository on GitHub (do not initialise it with a README).
2. Add it as the remote and push:

     git remote add origin https://github.com/<your-user>/<your-repo>.git
     git branch -M main
     git push -u origin main

3. In your logged-in Vercel dashboard choose "Add New → Project", import that
   repository and click Deploy. Vercel detects the static site automatically
   and serves source/index.html at the root of your free *.vercel.app domain.
