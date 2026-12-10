# `js/directory-data.js` Guide

## Purpose
Campus buildings, rooms, departments, faculty aur clubs ka central sample database hai. IDs ke through records cross-linked hain.

## Main exports
- `buildings`
- `departments`
- `faculty`
- `clubs`
- `CLUB_CATEGORIES`

## Relationships
- Building `rooms` contain room IDs.
- Department `buildingId` building ko reference karta hai.
- Faculty `departmentId` aur `buildingId` reference karta hai.
- Club `buildingId`, advisor aur members reference karta hai.
- Events `locationId` building rooms se match hota hai.

## Lookup helpers
- `getBuildingById()`
- `getDepartmentById()`
- `getFacultyById()`
- `getClubById()`
- `getClubByName()`
- `getFacultyInDepartment()`
- `getDepartmentsInBuilding()`
- `getEventsInBuilding()`
- `getBuildingForLocation()`
- `getMemberCount()`

## Data status
Comments explicitly all names, rooms, programs, office hours and emails ko sample data batate hain. These should be replaced before real deployment.

```mermaid
flowchart LR
  B[Building] --> R[Rooms]
  B --> D[Departments]
  D --> F[Faculty]
  B --> C[Clubs]
  E[Events] --> R
```
