# H5P Content Directory for Chapter 1

## Base Video Source
- **YouTube URL**: `https://www.youtube.com/watch?v=Uwb8cE92crY`

## Authoring in Lumi
1. Open Lumi and create a new **Interactive Video**.
2. Under **Step 1: Add a video**, paste the YouTube URL: `https://www.youtube.com/watch?v=Uwb8cE92crY`.
3. Add your interactions, quizzes, and bookmarks.
4. Export as a `.h5p` file.
5. Unzip the exported `.h5p` file directly into this directory (`/h5p/chapter-1/`).

## Expected Folder Structure
```
h5p/
└── chapter-1/
    ├── h5p.json
    ├── content/
    │   ├── content.json
    │   └── images/ ...
    └── [h5p library directories, e.g. H5P.InteractiveVideo-1.22, etc.]
```

*Note: If `h5p.json` is not present, `course/chapter-1.html` will automatically render the YouTube video directly as a fallback.*
