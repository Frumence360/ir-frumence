const palette = {
  ink: "#0F1130",
  inkSoft: "#1B1E45",
  ivory: "#FBF7EE",
  cream: "#F4ECDA",
  amber: "#D4A256",
  amberDeep: "#B8862F",
  rose: "#E8997C",
  sage: "#8FA37E",
  white: "#FFFFFF",
};

const colors = {
  light: {
    text: palette.ink,
    tint: palette.amber,

    background: palette.ivory,
    foreground: palette.ink,

    card: palette.white,
    cardForeground: palette.ink,

    primary: palette.ink,
    primaryForeground: palette.ivory,

    secondary: palette.cream,
    secondaryForeground: palette.ink,

    muted: "#EDE5D2",
    mutedForeground: "#6B6750",

    accent: palette.amber,
    accentForeground: palette.ink,
    amberDeep: palette.amberDeep,

    accentSoft: "#F2DFB8",
    rose: palette.rose,
    sage: palette.sage,
    inkSoft: palette.inkSoft,

    destructive: "#C85A4A",
    destructiveForeground: palette.ivory,

    border: "#E5DBC4",
    input: "#E5DBC4",
  },

  dark: {
    text: palette.ivory,
    tint: palette.amber,

    background: palette.ink,
    foreground: palette.ivory,

    card: palette.inkSoft,
    cardForeground: palette.ivory,

    primary: palette.amber,
    primaryForeground: palette.ink,

    secondary: "#252850",
    secondaryForeground: palette.ivory,

    muted: "#202449",
    mutedForeground: "#9C9DBD",

    accent: palette.amber,
    accentForeground: palette.ink,
    amberDeep: palette.amberDeep,

    accentSoft: "#3A3162",
    rose: palette.rose,
    sage: palette.sage,
    inkSoft: palette.inkSoft,

    destructive: "#E07565",
    destructiveForeground: palette.ivory,

    border: "#2A2D58",
    input: "#2A2D58",
  },

  radius: 18,
};

export default colors;
