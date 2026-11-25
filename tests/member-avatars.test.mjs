import test from "node:test";
import assert from "node:assert/strict";
import { memberAvatarPath } from "../src/lib/member-avatars.ts";
import { memberAvatars } from "../src/config/member-avatars.ts";

const active = { id: "alice", data: { status: "active" } };
const graduated = { id: "aina", data: { status: "graduated" } };

test("active avatar versions change centrally while graduated avatars stay fixed", () => {
  assert.equal(memberAvatarPath(active), memberAvatars.pathsBySet[memberAvatars.activeSet].alice);
  assert.equal(memberAvatarPath(graduated), memberAvatars.pathsBySet.graduated.aina);
  const next = { activeSet: "17th", overrides: {} };
  assert.equal(memberAvatarPath(active, next), "members/alice/profile/avatars/17th.jpg");
  assert.equal(memberAvatarPath(graduated, next), "members/aina/profile/avatars/graduated.jpg");
});

test("explicit per-member resource paths take precedence over the version rule", () => {
  assert.equal(memberAvatarPath(active, {
    activeSet: "16th", overrides: { alice: "members/alice/profile/avatars/special.webp" },
    pathsBySet: { "16th": { alice: "members/alice/profile/avatars/16th.jpg" } },
  }), "members/alice/profile/avatars/special.webp");
});
