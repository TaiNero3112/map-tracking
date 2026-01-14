/// <reference types="google.maps" />

declare namespace google.maps {
  interface Map {
    getCenter(): LatLng | null;
  }
}
