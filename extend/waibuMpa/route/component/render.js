const component = {
  method: 'POST',
  noCacheReq: true,
  handler: async function (req, reply) {
    return await this._renderReq(req, reply)
  }
}

export default component
