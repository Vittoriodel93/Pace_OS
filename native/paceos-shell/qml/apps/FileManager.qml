import QtQuick
import QtQuick.Controls
import QtQuick.Layouts

Rectangle {
 id: root
 color: "#17191f"
 property string currentUri: ""
 property string nextPageToken: ""
 property bool loading: false
 property var entries: []
 property var selectedUris: []
 property string activeJob: ""
 property string destinationUri: ""
 function refresh(){ loadDirectory("") }
 function loadDirectory(token){
  loading=true; nextPageToken=token||""; filesClient.listDirectory(currentUri,nextPageToken,100)
 }
 function selectUri(uri,checked){
  var a=selectedUris.slice(),i=a.indexOf(uri)
  if(checked&&i<0)a.push(uri); else if(!checked&&i>=0)a.splice(i,1)
  selectedUris=a
 }
 function runTransfer(kind){
  if(selectedUris.length===0)return
  if(kind==="copy")filesClient.startCopy(selectedUris,destinationField.text)
  else if(kind==="move")filesClient.startMove(selectedUris,destinationField.text)
  else filesClient.startTrash(selectedUris)
 }
 Connections {
  target:filesClient
  function onDirectoryListed(items,next){root.entries=items;root.nextPageToken=next;root.loading=false;status.text=items.length+" elementi"}
  function onRequestFailed(op,msg){root.loading=false;status.text=op+": "+msg}
  function onItemInfoReady(info){status.text=(info.display_name||info.name||"Elemento")+" · "+(info.size||0)+" byte"}
  function onDirectoryChanged(uri){if(uri===root.currentUri)root.refresh()}
  function onJobStarted(op,id){root.activeJob=id;status.text=op+" avviato"}
  function onJobProgress(id,done,total,name){if(id===root.activeJob){status.text="Elementi: "+done+" / "+total+" · "+name}}\n  function onJobBytesProgress(id,done,total,name){if(id===root.activeJob){progress.value=total?done/total:0;status.text="Byte: "+done.toLocaleString()+" / "+total.toLocaleString()+" · "+name}}
  function onJobFinished(id,state,message){if(id===root.activeJob){status.text=state+(message.length?" · "+message:"");root.activeJob="";progress.value=0;root.refresh()}}
  function onOperationFinished(op,value){status.text=op+" completato";root.refresh()}
  function onMountsListed(mounts){mountList.model=mounts}
 }
 ColumnLayout{
  anchors.fill:parent;anchors.margins:12;spacing:8
  RowLayout{
   Layout.fillWidth:true
   TextField{id:location;Layout.fillWidth:true;text:root.currentUri;placeholderText:"URI file://, smb://, nfs://, dav(s):// o trash://"}
   Button{text:"Apri";onClicked:{root.currentUri=location.text;root.selectedUris=[];root.refresh()}}
   Button{text:"Home";onClicked:{root.currentUri=filesClient.homeUri;location.text=root.currentUri;root.refresh()}}
   Button{text:"Mount";onClicked:filesClient.listMounts()}
  }
  RowLayout{
   Layout.fillWidth:true
   Button{text:"Nuova cartella";onClicked:newFolder.open()}
   Button{text:"Nuovo file";onClicked:newFile.open()}
   Button{text:"Rinomina";enabled:root.selectedUris.length===1;onClicked:renameDialog.open()}
   Button{text:"Copia";enabled:root.selectedUris.length>0;onClicked:transferDialog.kind="copy";transferDialog.open()}
   Button{text:"Sposta";enabled:root.selectedUris.length>0;onClicked:transferDialog.kind="move";transferDialog.open()}
   Button{text:"Cestino";enabled:root.selectedUris.length>0;onClicked:filesClient.startTrash(root.selectedUris)}
   Button{text:"Ripristina";enabled:root.selectedUris.length===1&&root.currentUri.startsWith("trash:");onClicked:filesClient.restoreTrashItem(root.selectedUris[0])}
  }
  Label{id:status;Layout.fillWidth:true;color:"#aeb4c2";elide:Text.ElideRight;text:"Pronto"}
  ProgressBar{id:progress;Layout.fillWidth:true;from:0;to:1;value:0}
  RowLayout{
   Layout.fillWidth:true
   Label{Layout.fillWidth:true;color:"#9da4b2";text:root.selectedUris.length+" selezionati"}
   Button{text:"Annulla operazione";enabled:root.activeJob.length>0;onClicked:filesClient.cancelJob(root.activeJob)}
   Button{text:"Aggiorna";onClicked:root.refresh()}
   Button{text:"Altri";enabled:!root.loading&&root.nextPageToken.length>0;onClicked:root.loadDirectory(root.nextPageToken)}
  }
  ListView{
   id:list;Layout.fillWidth:true;Layout.fillHeight:true;clip:true;model:root.entries
   delegate:Rectangle{
    required property var modelData
    width:list.width;height:42;color:mouse.containsMouse?"#303440":"transparent";radius:4
    RowLayout{
     anchors.fill:parent;anchors.leftMargin:8;anchors.rightMargin:8
     CheckBox{checked:root.selectedUris.indexOf(modelData.uri)>=0;onToggled:root.selectUri(modelData.uri,checked)}
     Label{text:modelData.item_type==="directory"?"📁":modelData.item_type==="symlink"?"↗":"📄";color:"#e5e7eb"}
     Label{Layout.fillWidth:true;text:modelData.display_name||modelData.name||"(senza nome)";color:"#f2f3f7";elide:Text.ElideRight}
     Label{text:modelData.item_type;color:"#9299a8";font.pixelSize:11}
    }
    MouseArea{id:mouse;anchors.fill:parent;z:-1;hoverEnabled:true;onDoubleClicked:{if(modelData.item_type==="directory"){root.currentUri=modelData.uri;location.text=root.currentUri;root.selectedUris=[];root.refresh()}else filesClient.getItemInfo(modelData.uri)}}
   }
  }
  GroupBox{
   title:"Dischi USB e condivisioni montate";Layout.fillWidth:true
   RowLayout{
    anchors.fill:parent
    ListView{id:mountList;Layout.fillWidth:true;Layout.preferredHeight:70;orientation:Qt.Horizontal;spacing:8
     delegate:Button{required property var modelData;text:modelData.name||modelData.uri;onClicked:{root.currentUri=modelData.uri;location.text=root.currentUri;root.refresh()}}
    }
    Button{text:"Rileva";onClicked:filesClient.listMounts()}
   }
  }
 }
 Dialog{id:newFolder;title:"Crea cartella";standardButtons:Dialog.Ok|Dialog.Cancel;modal:true
  contentItem:TextField{id:folderName;placeholderText:"Nome cartella"}
  onAccepted:filesClient.createDirectory(root.currentUri,folderName.text)
 }
 Dialog{id:newFile;title:"Crea file vuoto";standardButtons:Dialog.Ok|Dialog.Cancel;modal:true
  contentItem:TextField{id:fileName;placeholderText:"Nome file"}
  onAccepted:filesClient.createEmptyFile(root.currentUri,fileName.text)
 }
 Dialog{id:renameDialog;title:"Rinomina";standardButtons:Dialog.Ok|Dialog.Cancel;modal:true
  contentItem:TextField{id:newName;placeholderText:"Nuovo nome"}
  onAccepted:filesClient.renameItem(root.selectedUris[0],newName.text)
 }
 Dialog{id:transferDialog;property string kind:"copy";title:kind==="copy"?"Copia in…":"Sposta in…";standardButtons:Dialog.Ok|Dialog.Cancel;modal:true
  contentItem:TextField{id:destinationField;text:root.currentUri;placeholderText:"URI cartella di destinazione"}
  onAccepted:root.runTransfer(kind)
 }
 Component.onCompleted:{root.currentUri=filesClient.homeUri;location.text=root.currentUri;root.refresh();filesClient.listMounts()}
}