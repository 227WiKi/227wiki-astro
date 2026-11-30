export function checkBlogBuildMode(command, env = process.env) {
  if (command === "build" && env.BLOG_DATA_MODE === "fixture") throw Error("Static builds require full blog data");
}
