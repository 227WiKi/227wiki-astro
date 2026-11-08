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
      "alice": "members/alice/profile/avatars/sets/16th/avatar.jpg",
      "emma": "members/emma/profile/avatars/sets/16th/avatar.jpg",
      "haruka": "members/haruka/profile/avatars/sets/16th/avatar.jpg",
      "iko": "members/iko/profile/avatars/sets/16th/avatar.jpg",
      "julie": "members/julie/profile/avatars/sets/16th/avatar.jpg",
      "mana": "members/mana/profile/avatars/sets/16th/avatar.jpg",
      "mao": "members/mao/profile/avatars/sets/16th/avatar.jpg",
      "minami": "members/minami/profile/avatars/sets/16th/avatar.jpg",
      "mirei": "members/mirei/profile/avatars/sets/16th/avatar.jpg",
      "misaki": "members/misaki/profile/avatars/sets/16th/avatar.jpg",
      "nao": "members/nao/profile/avatars/sets/16th/avatar.jpg",
      "rino": "members/rino/profile/avatars/sets/16th/avatar.jpg",
      "sally": "members/sally/profile/avatars/sets/16th/avatar.jpg",
      "satsuki": "members/satsuki/profile/avatars/sets/16th/avatar.jpg",
      "uta": "members/uta/profile/avatars/sets/16th/avatar.jpg"
    }
  },
};
