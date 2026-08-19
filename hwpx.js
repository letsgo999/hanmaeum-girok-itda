/* 기록잇다 — 오프라인 HWPX (ZIP STORE) 생성기
 * 외부 라이브러리 없음. file:// 에서도 동작.
 */
(function (global) {
  "use strict";

  var CRC_TABLE = (function () {
    var t = new Uint32Array(256);
    for (var n = 0; n < 256; n++) {
      var c = n;
      for (var k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      t[n] = c >>> 0;
    }
    return t;
  })();

  function crc32(u8) {
    var c = 0xffffffff;
    for (var i = 0; i < u8.length; i++) c = CRC_TABLE[(c ^ u8[i]) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  }

  function u8(str) {
    return new TextEncoder().encode(str);
  }

  function concat(parts) {
    var n = 0;
    for (var i = 0; i < parts.length; i++) n += parts[i].length;
    var out = new Uint8Array(n);
    var o = 0;
    for (var j = 0; j < parts.length; j++) {
      out.set(parts[j], o);
      o += parts[j].length;
    }
    return out;
  }

  function dv(n) {
    return new DataView(new ArrayBuffer(n));
  }

  function zipStore(files) {
    var locals = [];
    var centrals = [];
    var offset = 0;
    for (var i = 0; i < files.length; i++) {
      var name = u8(files[i].name);
      var data = files[i].data;
      var crc = crc32(data);
      var lh = dv(30);
      lh.setUint32(0, 0x04034b50, true);
      lh.setUint16(4, 20, true);
      lh.setUint16(6, 0x0800, true);
      lh.setUint16(8, 0, true);
      lh.setUint16(10, 0, true);
      lh.setUint16(12, 0, true);
      lh.setUint32(14, crc, true);
      lh.setUint32(18, data.length, true);
      lh.setUint32(22, data.length, true);
      lh.setUint16(26, name.length, true);
      lh.setUint16(28, 0, true);
      var local = concat([new Uint8Array(lh.buffer), name, data]);
      locals.push(local);
      var ch = dv(46);
      ch.setUint32(0, 0x02014b50, true);
      ch.setUint16(4, 20, true);
      ch.setUint16(6, 20, true);
      ch.setUint16(8, 0x0800, true);
      ch.setUint16(10, 0, true);
      ch.setUint16(12, 0, true);
      ch.setUint16(14, 0, true);
      ch.setUint32(16, crc, true);
      ch.setUint32(20, data.length, true);
      ch.setUint32(24, data.length, true);
      ch.setUint16(28, name.length, true);
      ch.setUint16(30, 0, true);
      ch.setUint16(32, 0, true);
      ch.setUint16(34, 0, true);
      ch.setUint16(36, 0, true);
      ch.setUint32(38, 0, true);
      ch.setUint32(42, offset, true);
      centrals.push(concat([new Uint8Array(ch.buffer), name]));
      offset += local.length;
    }
    var central = concat(centrals);
    var end = dv(22);
    end.setUint32(0, 0x06054b50, true);
    end.setUint16(4, 0, true);
    end.setUint16(6, 0, true);
    end.setUint16(8, files.length, true);
    end.setUint16(10, files.length, true);
    end.setUint32(12, central.length, true);
    end.setUint32(16, offset, true);
    end.setUint16(20, 0, true);
    return concat(locals.concat([central, new Uint8Array(end.buffer)]));
  }

  function xmlEsc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function para(id, text, charId) {
    var t = xmlEsc(text);
    if (t === "") t = " ";
    return (
      '<hp:p id="' +
      id +
      '" paraPrIDRef="0" styleIDRef="0" pageBreak="0" columnBreak="0" merged="0">' +
      '<hp:run charPrIDRef="' +
      (charId || 0) +
      '"><hp:t>' +
      t +
      "</hp:t></hp:run></hp:p>"
    );
  }

  function headerXml() {
    return (
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<hh:head xmlns:hh="http://www.hancom.co.kr/hwpml/2011/head" xmlns:hp="http://www.hancom.co.kr/hwpml/2011/paragraph" version="1.4" secCnt="1">' +
      '<hh:beginNum page="1" footnote="1" endnote="1" pic="1" tbl="1" equation="1"/>' +
      "<hh:refList>" +
      '<hh:fontfaces itemCnt="1"><hh:fontface lang="HANGUL" fontCnt="1">' +
      '<hh:font id="0" face="함초롬바탕" type="TTF" isEmbedded="0"><hh:typeInfo familyType="FCAT_GOTHIC" serifStyle="SERIF" weight="MEDIUM" proportion="MODERN" contrast="NONE" strokeVariation="STROKE_FILL" armStyle="STRAIGHT_ARMS" letterform="NORMAL" midline="MIDLINE_STANDARD" xHeight="CONSTANT_LARGE"/></hh:font>' +
      "</hh:fontface>" +
      '<hh:fontface lang="LATIN" fontCnt="1"><hh:font id="0" face="함초롬바탕" type="TTF" isEmbedded="0"><hh:typeInfo familyType="FCAT_GOTHIC" serifStyle="SERIF" weight="MEDIUM" proportion="MODERN" contrast="NONE" strokeVariation="STROKE_FILL" armStyle="STRAIGHT_ARMS" letterform="NORMAL" midline="MIDLINE_STANDARD" xHeight="CONSTANT_LARGE"/></hh:font></hh:fontface>' +
      '<hh:fontface lang="HANJA" fontCnt="1"><hh:font id="0" face="함초롬바탕" type="TTF" isEmbedded="0"><hh:typeInfo familyType="FCAT_GOTHIC" serifStyle="SERIF" weight="MEDIUM" proportion="MODERN" contrast="NONE" strokeVariation="STROKE_FILL" armStyle="STRAIGHT_ARMS" letterform="NORMAL" midline="MIDLINE_STANDARD" xHeight="CONSTANT_LARGE"/></hh:font></hh:fontface>' +
      '<hh:fontface lang="JAPANESE" fontCnt="1"><hh:font id="0" face="함초롬바탕" type="TTF" isEmbedded="0"><hh:typeInfo familyType="FCAT_GOTHIC" serifStyle="SERIF" weight="MEDIUM" proportion="MODERN" contrast="NONE" strokeVariation="STROKE_FILL" armStyle="STRAIGHT_ARMS" letterform="NORMAL" midline="MIDLINE_STANDARD" xHeight="CONSTANT_LARGE"/></hh:font></hh:fontface>' +
      '<hh:fontface lang="OTHER" fontCnt="1"><hh:font id="0" face="함초롬바탕" type="TTF" isEmbedded="0"><hh:typeInfo familyType="FCAT_GOTHIC" serifStyle="SERIF" weight="MEDIUM" proportion="MODERN" contrast="NONE" strokeVariation="STROKE_FILL" armStyle="STRAIGHT_ARMS" letterform="NORMAL" midline="MIDLINE_STANDARD" xHeight="CONSTANT_LARGE"/></hh:font></hh:fontface>' +
      '<hh:fontface lang="SYMBOL" fontCnt="1"><hh:font id="0" face="함초롬바탕" type="TTF" isEmbedded="0"><hh:typeInfo familyType="FCAT_GOTHIC" serifStyle="SERIF" weight="MEDIUM" proportion="MODERN" contrast="NONE" strokeVariation="STROKE_FILL" armStyle="STRAIGHT_ARMS" letterform="NORMAL" midline="MIDLINE_STANDARD" xHeight="CONSTANT_LARGE"/></hh:font></hh:fontface>' +
      '<hh:fontface lang="USER" fontCnt="1"><hh:font id="0" face="함초롬바탕" type="TTF" isEmbedded="0"><hh:typeInfo familyType="FCAT_GOTHIC" serifStyle="SERIF" weight="MEDIUM" proportion="MODERN" contrast="NONE" strokeVariation="STROKE_FILL" armStyle="STRAIGHT_ARMS" letterform="NORMAL" midline="MIDLINE_STANDARD" xHeight="CONSTANT_LARGE"/></hh:font></hh:fontface>' +
      "</hh:fontfaces>" +
      '<hh:borderFills itemCnt="3">' +
      '<hh:borderFill id="0" threeD="0" shadow="0" centerLine="NONE" breakCellSeparateLine="0"><hh:slash type="NONE" crooked="0" isCounter="0"/><hh:backSlash type="NONE" crooked="0" isCounter="0"/><hh:leftBorder type="NONE" width="0.1 mm" color="#000000"/><hh:rightBorder type="NONE" width="0.1 mm" color="#000000"/><hh:topBorder type="NONE" width="0.1 mm" color="#000000"/><hh:bottomBorder type="NONE" width="0.1 mm" color="#000000"/><hh:diagonal type="SOLID" width="0.1 mm" color="#000000"/><hh:fillBrush><hh:winBrush faceColor="none" hatchColor="#AAAAAA" alpha="0"/></hh:fillBrush></hh:borderFill>' +
      '<hh:borderFill id="1" threeD="0" shadow="0" centerLine="NONE" breakCellSeparateLine="0"><hh:slash type="NONE" crooked="0" isCounter="0"/><hh:backSlash type="NONE" crooked="0" isCounter="0"/><hh:leftBorder type="NONE" width="0.1 mm" color="#000000"/><hh:rightBorder type="NONE" width="0.1 mm" color="#000000"/><hh:topBorder type="NONE" width="0.1 mm" color="#000000"/><hh:bottomBorder type="NONE" width="0.1 mm" color="#000000"/><hh:diagonal type="SOLID" width="0.1 mm" color="#000000"/><hh:fillBrush><hh:winBrush faceColor="none" hatchColor="#AAAAAA" alpha="0"/></hh:fillBrush></hh:borderFill>' +
      '<hh:borderFill id="2" threeD="0" shadow="0" centerLine="NONE" breakCellSeparateLine="0"><hh:slash type="NONE" crooked="0" isCounter="0"/><hh:backSlash type="NONE" crooked="0" isCounter="0"/><hh:leftBorder type="NONE" width="0.1 mm" color="#000000"/><hh:rightBorder type="NONE" width="0.1 mm" color="#000000"/><hh:topBorder type="NONE" width="0.1 mm" color="#000000"/><hh:bottomBorder type="NONE" width="0.1 mm" color="#000000"/><hh:diagonal type="SOLID" width="0.1 mm" color="#000000"/><hh:fillBrush><hh:winBrush faceColor="#FFFFFF" hatchColor="#AAAAAA" alpha="0"/></hh:fillBrush></hh:borderFill>' +
      "</hh:borderFills>" +
      '<hh:charProperties itemCnt="2">' +
      '<hh:charPr id="0" height="1000" textColor="#000000" shadeColor="none" useFontSpace="0" useKerning="0" symMark="NONE" borderFillIDRef="0"><hh:fontRef hangul="0" latin="0" hanja="0" japanese="0" other="0" symbol="0" user="0"/><hh:ratio hangul="100" latin="100" hanja="100" japanese="100" other="100" symbol="100" user="100"/><hh:spacing hangul="0" latin="0" hanja="0" japanese="0" other="0" symbol="0" user="0"/><hh:relSz hangul="100" latin="100" hanja="100" japanese="100" other="100" symbol="100" user="100"/><hh:offset hangul="0" latin="0" hanja="0" japanese="0" other="0" symbol="0" user="0"/><hh:italic/><hh:bold/><hh:underline type="NONE" shape="SOLID" color="#000000"/><hh:strikeout type="NONE" shape="SOLID" color="#000000"/><hh:outline type="NONE"/><hh:shadow type="NONE"/></hh:charPr>' +
      '<hh:charPr id="1" height="1400" textColor="#1F3864" shadeColor="none" useFontSpace="0" useKerning="0" symMark="NONE" borderFillIDRef="0"><hh:fontRef hangul="0" latin="0" hanja="0" japanese="0" other="0" symbol="0" user="0"/><hh:ratio hangul="100" latin="100" hanja="100" japanese="100" other="100" symbol="100" user="100"/><hh:spacing hangul="0" latin="0" hanja="0" japanese="0" other="0" symbol="0" user="0"/><hh:relSz hangul="100" latin="100" hanja="100" japanese="100" other="100" symbol="100" user="100"/><hh:offset hangul="0" latin="0" hanja="0" japanese="0" other="0" symbol="0" user="0"/><hh:italic/><hh:bold/><hh:underline type="NONE" shape="SOLID" color="#000000"/><hh:strikeout type="NONE" shape="SOLID" color="#000000"/><hh:outline type="NONE"/><hh:shadow type="NONE"/></hh:charPr>' +
      "</hh:charProperties>" +
      '<hh:tabProperties itemCnt="1"><hh:tabPr id="0" autoTabLeft="0" autoTabRight="0"/></hh:tabProperties>' +
      '<hh:numberings itemCnt="1"><hh:numbering id="0" start="0"/></hh:numberings>' +
      '<hh:paraProperties itemCnt="1">' +
      '<hh:paraPr id="0" tabPrIDRef="0" condense="0" fontLineHeight="0" snapToGrid="1" suppressLineNumbers="0" checked="0"><hh:align horizontal="JUSTIFY" vertical="BASELINE"/><hh:heading type="NONE" idRef="0" level="0"/><hh:breakSetting breakLatinWord="KEEP_WORD" breakNonLatinWord="KEEP_WORD" widowOrphan="0" keepWithNext="0" keepLines="0" pageBreakBefore="0" lineWrap="BREAK"/><hh:autoSpacing eAsianEng="0" eAsianNum="0"/><hh:lineSpacing type="PERCENT" value="160" unit="HWPUNIT"/><hh:border fillIDRef="0" offsetLeft="0" offsetRight="0" offsetTop="0" offsetBottom="0" connect="0" ignoreMargin="0"/></hh:paraPr>' +
      "</hh:paraProperties>" +
      '<hh:styles itemCnt="1"><hh:style id="0" type="PARA" name="바탕글" engName="Normal" paraPrIDRef="0" charPrIDRef="0" nextStyleIDRef="0" langID="1042" lockForm="0"/></hh:styles>' +
      "</hh:refList>" +
      '<hh:compatibleDocument targetProgram="HWP201X"><hh:layoutCompatibility/></hh:compatibleDocument>' +
      "</hh:head>"
    );
  }

  function sectionXml(lines) {
    var parts = [];
    for (var i = 0; i < lines.length; i++) {
      var charId = i === 0 ? 1 : 0;
      parts.push(para(i, lines[i], charId));
    }
    if (!parts.length) parts.push(para(0, " ", 0));
    return (
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<hs:sec xmlns:hs="http://www.hancom.co.kr/hwpml/2011/section" xmlns:hp="http://www.hancom.co.kr/hwpml/2011/paragraph" xmlns:hc="http://www.hancom.co.kr/hwpml/2011/core">' +
      parts.join("") +
      "</hs:sec>"
    );
  }

  function contentHpf() {
    return (
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<opf:package xmlns:opf="http://www.idpf.org/2007/opf/" version="2.0">' +
      "<opf:metadata/>" +
      "<opf:manifest>" +
      '<opf:item id="header" href="header.xml" media-type="application/xml"/>' +
      '<opf:item id="section0" href="section0.xml" media-type="application/xml"/>' +
      "</opf:manifest>" +
      "<opf:spine>" +
      '<opf:itemref idref="header"/>' +
      '<opf:itemref idref="section0"/>' +
      "</opf:spine></opf:package>"
    );
  }

  function containerXml() {
    return (
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<container xmlns="urn:oasis:names:tc:opendocument:xmlns:container" version="1.0">' +
      "<rootfiles><rootfile full-path=\"Contents/content.hpf\" media-type=\"application/hwpml-package+xml\"/></rootfiles>" +
      "</container>"
    );
  }

  function versionXml() {
    return (
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<ha:HWPApplicationSetting xmlns:ha="http://www.hancom.co.kr/hwpml/2011/app">' +
      '<ha:CaretPosition listIDRef="0" paraIDRef="0" pos="0"/>' +
      "</ha:HWPApplicationSetting>"
    );
  }

  function settingsXml() {
    return (
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<ha:HWPMLSetting xmlns:ha="http://www.hancom.co.kr/hwpml/2011/app">' +
      '<ha:CaretPosition listIDRef="0" paraIDRef="0" pos="0"/>' +
      "</ha:HWPMLSetting>"
    );
  }

  function buildHwpx(lines) {
    var text = (lines || []).join("\n");
    var files = [
      { name: "mimetype", data: u8("application/hwp+zip") },
      { name: "version.xml", data: u8(versionXml()) },
      { name: "settings.xml", data: u8(settingsXml()) },
      { name: "META-INF/container.xml", data: u8(containerXml()) },
      { name: "Contents/content.hpf", data: u8(contentHpf()) },
      { name: "Contents/header.xml", data: u8(headerXml()) },
      { name: "Contents/section0.xml", data: u8(sectionXml(lines || [""])) },
      { name: "Preview/PrvText.txt", data: u8(text.slice(0, 2000)) },
    ];
    return zipStore(files);
  }

  function downloadHwpx(filename, lines) {
    var bytes = buildHwpx(lines);
    var blob = new Blob([bytes], { type: "application/hwp+zip" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      URL.revokeObjectURL(a.href);
      a.remove();
    }, 1500);
    return bytes.length;
  }

  global.HanmaeumHwpx = { buildHwpx: buildHwpx, downloadHwpx: downloadHwpx, zipStore: zipStore };
})(window);
