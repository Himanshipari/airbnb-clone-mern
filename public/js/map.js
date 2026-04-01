      mapboxgl.accessToken = mapToken;

	// TO MAKE THE MAP APPEAR YOU MUST
	// ADD YOUR ACCESS TOKEN FROM
	// https://account.mapbox.com
    const map = new mapboxgl.Map({
        container: "map", // container ID
        style:"mapbox://styles/mapbox/dark-v11",//style Url
        center: listing.geometry?.coordinates || [77.2090, 28.6139], // starting position [lng, lat]
        zoom: 9 // starting zoom
    });

    const marker = new mapboxgl.Marker({color:"red"})
        .setLngLat(listing.geometry?.coordinates || [77.2090, 28.6139]) //Listing.geometry.coordinates
        .setPopup(
            new mapboxgl.Popup({offset:25}).setHTML(
            `<h4>${listing.title}</h4><p>Exact Location will be provided after booking</p>`
        )
     )
    .addTo(map);

