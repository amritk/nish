// WP60: an interface cannot declare `constructor`: no class method can have
// that name, so no class could ever implement the signature.
export interface Shape {
  constructor(): void;
}
