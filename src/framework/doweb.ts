export async function doweb(ctx: any) {
  try {
    const instance: { [key: string]: any } = {
      suppliedFormat: "",
      suppliedUid: "",
      suppliedPassword: "",
      suppliedActionID: "",
      suppliedClientID: "",
      suppliedSessionID: "",
      suppliedIPAddress: "",
      suppliedQueryString: "",
      suppliedFieldList: "",
      suppliedActionType: "",
      suppliedNotifyReq: "",
      suppliedBooleanDest: "",
      suppliedEmailAddrList: "",
      suppliedPrinterAddr: "",
      suppliedSaveDir: "",
      suppliedStorageRoot: "",
      suppliedOutputFormat: "",
      suppliedDistType: "",
      suppliedDataFile: "",
    };

    const query: { [key: string]: any } = {};

    for (const key in ctx.query) {
      query[key.toLowerCase()] = ctx.query[key];
    }

    let lSuccess: Boolean = false;
    const canExec = init(query, instance);

    
    if (canExec) {
      if (instance.suppliedActionType === "Q") {
        lSuccess = queue(instance);
      } else if (instance.suppliedActionType === "A") {
        lSuccess = async(instance);
      } else {
        lSuccess = act(instance);
        if (lSuccess) {
          lSuccess = render(instance);
        }
      }
    }
    log(instance);
    lSuccess = distribute(instance);
    if (lSuccess) {
    }
  } catch (err) {}
}

function init(query: { [key: string]: any }, instance: { [key: string]: any }) {
  let isSuccess = false;
  instance.suppliedFormat = query["I0"] || "";
  instance.suppliedUid = query["I1"] || "";
  instance.suppliedActionID = query["I3"] || "";
  instance.suppliedClientID = query["I4"];

  instance.suppliedSessionid = query["I5"];
  instance.doDebug = Boolean(query["I6"]);
  instance.suppliedFieldList = query["I7"];
  instance.suppliedActionType = query["I8"]; /* 'Q' or ''       */
  instance.suppliedNotifyReq = query["I8a"];
  instance.SuppliedDistType =
    query[
      "I8b"
    ]; /* '(B)oth or '' (B)oth means return the response back to client along with distribution */
  instance.suppliedBooleanDest = query["I9"];
  instance.suppliedEmailAddrList = query["I9e"]; /* Email address   */
  instance.suppliedPrinterAddr = query["I9p"]; /* printer address */
  instance.suppliedStorageRoot = query["I9s"]; /* Storage (non-blank = true) */
  instance.suppliedSaveDir = query["I9f"]; /* Save-to directory */
  instance.suppliedOutputFormat = query["I10"];














  return true;
}

function queue(instance: { [key: string]: any }) {
  return true;
}
function async(instance: { [key: string]: any }) {
  return true;
}
function act(instance: { [key: string]: any }) {
  return true;
}
function render(instance: { [key: string]: any }) {
  return true;
}

function distribute(instance: { [key: string]: any }) {
  return true;
}

function log(instance: { [key: string]: any }) {
  return true;
}
