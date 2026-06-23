// Cross-cutting UI flags the router resolves once (fonts loaded, motion
// preference) and threads to every phase screen.
export interface ScreenProps {
  fontsReady: boolean
  reduceMotion: boolean
}
