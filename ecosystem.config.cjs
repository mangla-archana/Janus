module.exports = {
  apps : [{
    name   : "janus",
    script : "server.ts",
    interpreter: "node",
    interpreterArgs: "--env-file=.env.development --import tsx",
    watch: true,
  }]
}
