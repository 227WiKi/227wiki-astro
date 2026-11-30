export interface MemberAvatarConfig {
  activeSet: string;
  overrides: Readonly<Record<string, string>>;
  pathsBySet?: Readonly<Record<string, Readonly<Record<string, string>>>>;
}

/** Update after the new set of square avatars has been uploaded to R2. */
export const memberAvatars: MemberAvatarConfig = {
  activeSet: "16th",
  // R2-relative paths for members whose image does not follow the default rule.
  overrides: {},
  pathsBySet: {
    "16th": {
      "alice": "members/alice/profile/avatars/16th.jpg",
      "emma": "members/emma/profile/avatars/16th.jpg",
      "haruka": "members/haruka/profile/avatars/16th.jpg",
      "iko": "members/iko/profile/avatars/16th.jpg",
      "julie": "members/julie/profile/avatars/16th.jpg",
      "mana": "members/mana/profile/avatars/16th.jpg",
      "mao": "members/mao/profile/avatars/16th.jpg",
      "minami": "members/minami/profile/avatars/16th.jpg",
      "mirei": "members/mirei/profile/avatars/16th.jpg",
      "misaki": "members/misaki/profile/avatars/16th.jpg",
      "nao": "members/nao/profile/avatars/16th.jpg",
      "rino": "members/rino/profile/avatars/16th.jpg",
      "sally": "members/sally/profile/avatars/16th.jpg",
      "satsuki": "members/satsuki/profile/avatars/16th.jpg",
      "uta": "members/uta/profile/avatars/16th.jpg"
    },
    "graduated": {
      "aina": "members/aina/profile/avatars/graduated.jpg",
      "chiharu": "members/chiharu/profile/avatars/graduated.jpg",
      "kanae": "members/kanae/profile/avatars/graduated.jpg",
      "luna": "members/luna/profile/avatars/graduated.jpg",
      "mei": "members/mei/profile/avatars/graduated.jpg",
      "mina": "members/mina/profile/avatars/graduated.jpg",
      "mizuha": "members/mizuha/profile/avatars/graduated.jpg",
      "moe": "members/moe/profile/avatars/graduated.jpg",
      "nagomi": "members/nagomi/profile/avatars/graduated.jpg",
      "oto": "members/oto/profile/avatars/graduated.jpg",
      "reina": "members/reina/profile/avatars/graduated.jpg",
      "ruri": "members/ruri/profile/avatars/graduated.jpg",
      "urara": "members/urara/profile/avatars/graduated.jpg"
    }
  },
};
