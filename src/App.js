import React, { useEffect, useState } from "react";
import {
  Spinner,
  Card,
  Container,
  Row,
  Col,
  Alert,
  Form,
  InputGroup,
  ListGroup
} from "react-bootstrap";
import "./App.css";

export default function App() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [locationInput, setLocationInput] = useState("");
  const [suggestions, setSuggestions] = useState([]);

  const [wilayah, setWilayah] = useState([]);
  const [provinsiList, setProvinsiList] = useState([]);
  const [kabupatenList, setKabupatenList] = useState([]);
  const [kecamatanList, setKecamatanList] = useState([]);
  const [desaList, setDesaList] = useState([]);

  const [selectedProvinsi, setSelectedProvinsi] = useState("");
  const [selectedKabupaten, setSelectedKabupaten] = useState("");
  const [selectedKecamatan, setSelectedKecamatan] = useState("");
  const [selectedDesa, setSelectedDesa] = useState("");

  // ✅ Ambil data wilayah dari output.json
  useEffect(() => {
    fetch("/output.json")
      .then((res) => res.json())
      .then((json) => {
        setWilayah(json);
        setProvinsiList(json.map((p) => ({ kode: p.kode, nama: p.nama })));

        // ✅ Set default Jakarta (kode 31)
        const defaultProv = json.find((prov) => prov.kode === "31");
        if (defaultProv) {
          setSelectedProvinsi(defaultProv.kode);
          setKabupatenList(defaultProv.kabupaten);

          const defaultKab = defaultProv.kabupaten.find((kab) => kab.kode === "31.71");
          if (defaultKab) {
            setSelectedKabupaten(defaultKab.kode);
            setKecamatanList(defaultKab.kecamatan);

            const defaultKec = defaultKab.kecamatan.find((kec) => kec.kode === "31.71.01");
            if (defaultKec) {
              setSelectedKecamatan(defaultKec.kode);
              setDesaList(defaultKec.desa);

              const defaultDesa = defaultKec.desa.find((d) => d.kode === "31.71.01.1001");
              if (defaultDesa) {
                setSelectedDesa(defaultDesa.kode);
                setLocationInput(defaultDesa.nama);
                fetchData(defaultDesa.kode);
              }
            }
          }
        }
      })
      .catch(() => setError("Gagal memuat daftar wilayah (lokal)."));
  }, []);

  // ✅ Fungsi fetch data cuaca
  const fetchData = async (kode) => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`https://api.bmkg.go.id/publik/prakiraan-cuaca?adm4=${kode}`);
      if (!response.ok) throw new Error("Gagal mengambil data cuaca.");
      const jsonData = await response.json();
      setData(jsonData);
    } catch (err) {
      setError(err.message);
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  // ✅ Dropdown Handler
  const handleProvinsiChange = (kode) => {
    setSelectedProvinsi(kode);
    const prov = wilayah.find((p) => p.kode === kode);
    setKabupatenList(prov ? prov.kabupaten : []);
    setKecamatanList([]);
    setDesaList([]);
    setSelectedKabupaten("");
    setSelectedKecamatan("");
    setSelectedDesa("");
    setLocationInput("");
  };

  const handleKabupatenChange = (kode) => {
    setSelectedKabupaten(kode);
    const prov = wilayah.find((p) => p.kode === selectedProvinsi);
    const kab = prov?.kabupaten.find((k) => k.kode === kode);
    setKecamatanList(kab ? kab.kecamatan : []);
    setDesaList([]);
    setSelectedKecamatan("");
    setSelectedDesa("");
    setLocationInput("");
  };

  const handleKecamatanChange = (kode) => {
    setSelectedKecamatan(kode);
    const prov = wilayah.find((p) => p.kode === selectedProvinsi);
    const kab = prov?.kabupaten.find((k) => k.kode === selectedKabupaten);
    const kec = kab?.kecamatan.find((kc) => kc.kode === kode);
    setDesaList(kec ? kec.desa : []);
    setSelectedDesa("");
    setLocationInput("");
  };

  const handleDesaChange = (kode) => {
    setSelectedDesa(kode);
    const prov = wilayah.find((p) => p.kode === selectedProvinsi);
    const kab = prov?.kabupaten.find((k) => k.kode === selectedKabupaten);
    const kec = kab?.kecamatan.find((kc) => kc.kode === selectedKecamatan);
    const desa = kec?.desa.find((d) => d.kode === kode);
    if (desa) {
      setLocationInput(desa.nama);
      fetchData(desa.kode);
    }
  };

  // ✅ Auto-suggest
  const handleInputChange = (e) => {
    const value = e.target.value;
    setLocationInput(value);
    if (value.length > 2) {
      const results = [];
      wilayah.forEach((prov) => {
        prov.kabupaten.forEach((kab) => {
          kab.kecamatan.forEach((kec) => {
            kec.desa.forEach((d) => {
              if (d.nama.toLowerCase().includes(value.toLowerCase())) {
                results.push({
                  kode: d.kode,
                  nama: d.nama,
                  provinsi: prov.nama,
                  kabupaten: kab.nama,
                  kecamatan: kec.nama
                });
              }
            });
          });
        });
      });
      setSuggestions(results.slice(0, 10));
    } else {
      setSuggestions([]);
    }
  };

  const handleSelectSuggestion = (item) => {
    setLocationInput(item.nama);
    setSuggestions([]);
    fetchData(item.kode);
  };

  return (
    <Container className="py-4">
      <h1 className="fw-bold text-center mb-4 text-white" style={{ fontSize: "2.5rem" }}>
        Prakiraan Cuaca Indonesia
      </h1>
      <p className="text-center text-white-50 mb-4" style={{ marginTop: '-10px' }}>
        API dari BMKG
      </p>

      {/* Dropdown Hierarki */}
      <div className="mb-3 text-white" style={{ maxWidth: "500px", margin: "auto" }}>
        <Form.Label>Provinsi</Form.Label>
        <Form.Select value={selectedProvinsi} onChange={(e) => handleProvinsiChange(e.target.value)}>
          <option value="">-- Pilih Provinsi --</option>
          {provinsiList.map((prov) => (
            <option key={prov.kode} value={prov.kode}>{prov.nama}</option>
          ))}
        </Form.Select>

        {kabupatenList.length > 0 && (
          <>
            <Form.Label className="mt-2">Kabupaten</Form.Label>
            <Form.Select value={selectedKabupaten} onChange={(e) => handleKabupatenChange(e.target.value)}>
              <option value="">-- Pilih Kabupaten --</option>
              {kabupatenList.map((kab) => (
                <option key={kab.kode} value={kab.kode}>{kab.nama}</option>
              ))}
            </Form.Select>
          </>
        )}

        {kecamatanList.length > 0 && (
          <>
            <Form.Label className="mt-2">Kecamatan</Form.Label>
            <Form.Select value={selectedKecamatan} onChange={(e) => handleKecamatanChange(e.target.value)}>
              <option value="">-- Pilih Kecamatan --</option>
              {kecamatanList.map((kec) => (
                <option key={kec.kode} value={kec.kode}>{kec.nama}</option>
              ))}
            </Form.Select>
          </>
        )}

        {desaList.length > 0 && (
          <>
            <Form.Label className="mt-2">Desa</Form.Label>
            <Form.Select value={selectedDesa} onChange={(e) => handleDesaChange(e.target.value)}>
              <option value="">-- Pilih Desa --</option>
              {desaList.map((d) => (
                <option key={d.kode} value={d.kode}>{d.nama}</option>
              ))}
            </Form.Select>
          </>
        )}
      </div>

      {/* Search */}
      <InputGroup className="mb-3" style={{ maxWidth: "500px", margin: "auto" }}>
        <Form.Control
          type="text"
          placeholder="Cari desa..."
          value={locationInput}
          onChange={handleInputChange}
        />
      </InputGroup>

      {suggestions.length > 0 && (
        <ListGroup style={{ maxWidth: "500px", margin: "auto" }}>
          {suggestions.map((item, index) => (
            <ListGroup.Item key={index} action onClick={() => handleSelectSuggestion(item)}>
              {item.nama} ({item.kecamatan}, {item.kabupaten}, {item.provinsi})
            </ListGroup.Item>
          ))}
        </ListGroup>
      )}

      {/* Loading */}
      {loading && (
        <div className="d-flex justify-content-center align-items-center vh-50">
          <Spinner animation="border" variant="light" />
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="text-center mt-3">
          <Alert variant="danger">{error}</Alert>
        </div>
      )}

      {/* Data Cuaca */}
      {!loading && data && (
        <>
          {data.lokasi && (
            <Card className="glass-card mb-4">
              <Card.Body>
                <Card.Title className="text-white">Lokasi</Card.Title>
                <Card.Text>
                  <strong>Desa:</strong> {data.lokasi.desa} <br />
                  <strong>Kecamatan:</strong> {data.lokasi.kecamatan || "N/A"} <br />
                  <strong>Kota/Kab:</strong> {data.lokasi.kotkab || "N/A"} <br />
                  <strong>Provinsi:</strong> {data.lokasi.provinsi || "N/A"} <br />
                  <strong>Koordinat:</strong> Lat {data.lokasi.lat}, Lon {data.lokasi.lon}
                </Card.Text>
              </Card.Body>
            </Card>
          )}

          <h3 className="mb-3 text-white">Detail Prakiraan Cuaca</h3>
          {data.data?.[0]?.cuaca?.length > 0 ? (
            data.data[0].cuaca.map((hari, indexHari) => (
              <div key={indexHari} className="mb-4">
                <h5 className="mb-3 text-white">
                  {(() => {
                    const firstItem = hari[0];
                    if (firstItem?.local_datetime) {
                      const date = new Date(firstItem.local_datetime);
                      return new Intl.DateTimeFormat("id-ID", {
                        weekday: "long",
                        day: "numeric",
                        month: "long",
                        year: "numeric"
                      }).format(date);
                    }
                    return `Hari ke-${indexHari + 1}`;
                  })()}
                </h5>
                <Row>
                  {hari.map((item, idx) => {
                    const imgUrl = item.image ? item.image.replace(/ /g, "%20") : "";
                    return (
                      <Col md={4} className="mb-3" key={idx}>
                        <Card className="glass-card h-100 text-white">
                          {imgUrl && (
                            <Card.Img
                              variant="top"
                              src={imgUrl}
                              alt={item.weather_desc}
                              style={{
                                width: "100px",
                                margin: "auto",
                                paddingTop: "10px"
                              }}
                            />
                          )}
                          <Card.Body>
                            <Card.Title>{item.weather_desc || "N/A"}</Card.Title>
                            <Card.Text>
                              <small>{item.local_datetime}</small>
                              <br />
                              🌡 {item.t}°C | 💧 {item.hu}% <br />
                              🌬 {item.ws} km/j ({item.wd}) <br />
                              {item.vs_text}
                            </Card.Text>
                          </Card.Body>
                        </Card>
                      </Col>
                    );
                  })}
                </Row>
              </div>
            ))
          ) : (
            <p className="text-white">Data prakiraan tidak ditemukan.</p>
          )}
        </>
      )}
    </Container>
  );
}
