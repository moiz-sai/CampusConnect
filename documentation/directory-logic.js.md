# `js/directory-logic.js` Guide

## Purpose
Departments aur faculty ke liye pure filtering, text matching, name formatting aur bookmarks logic. No DOM access, so functions standalone testable hain.

## Name functions
- `plainName()`: honorific like Dr./Mr. remove karta hai.
- `initials()`: first letters se initials banata hai.
- `tokenize()`: search query words split karta hai.

## Search text
- `departmentText()`: department name, description, programs, facilities aur location combine karta hai.
- `facultyText()`: faculty name, role, department, office aur research combine karta hai.
- AND matching har query word ko result text mein require karta hai.

## Filtering
- `filterDepartments()` building, saved and query filters apply karta hai.
- `filterFaculty()` department, saved and query filters apply karta hai.
- `buildingsWithDepartments()` dropdown ke liye only relevant buildings deta hai.

## Saved items
Key format `department:id` ya `faculty:id` hai. `toggleSaved()`, `loadSaved()` aur `saveSaved()` bookmarks localStorage `cc-saved-directory` mein manage karte hain.

`loadSaved()` stale IDs remove karta hai aur storage failure safely handle karta hai.

## Summary
`summarize()` result count, filter, search term aur saved-only state ka screen-reader-friendly sentence banata hai.
